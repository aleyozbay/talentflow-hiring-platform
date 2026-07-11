package com.smartict.hr.app.meetingUsers.service;

import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.app.meeting.repository.MeetingRepository;
import com.smartict.hr.app.meeting.service.MeetingServiceImpl;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersFilterDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersRequestDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersResponseDTO;
import com.smartict.hr.app.meetingUsers.entity.MeetingUsers;
import com.smartict.hr.app.meetingUsers.mapper.MeetingUsersMapper;
import com.smartict.hr.app.meetingUsers.repository.MeetingUsersRepository;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.meetingUsers.dto.MeetingPersonnelResponseDTO;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.service.UserService;
import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * MeetingUsers tablosu üzerinden kullanıcı ve toplantı ilişkilerini yönetir.
 * Kullanıcıları toplantıya atama, kullanıcıya atanmış toplantıları listeleme ve kayıt işlemleri sağlar.
 */
@Service("meetingusers")
public class MeetingUsersServiceImpl extends BaseServiceImpl<MeetingUsers, MeetingUsersRequestDTO, MeetingUsersResponseDTO> implements MeetingUsersService {

    private final MeetingRepository meetingRepository;
    private final MeetingUsersRepository meetingUsersRepository;
    private final UserService userService;
    private final MeetingServiceImpl meetingService;
    private final MeetingUsersMapper meetingUsersMapper;
    public MeetingUsersServiceImpl(MeetingUsersRepository repository,
                                   MeetingUsersMapper mapper,
                                   MeetingRepository meetingRepository,
                                   MeetingUsersRepository meetingUsersRepository,
                                   UserService userService, @Lazy MeetingServiceImpl meetingService) {
        super(repository, mapper);
        this.meetingRepository = meetingRepository;
        this.meetingUsersRepository = meetingUsersRepository;
        this.userService = userService;
        this.meetingService = meetingService;
        this.meetingUsersMapper = mapper;
    }

    //Belirli bir kullanıcıyı toplantıya atar.
    public void assignUserToMeeting(Long userId, Long meetingId) {
        MeetingUsers meetingUsers = new MeetingUsers();

        Optional<User> user = userService.findById(userId);
        Meeting meeting = meetingService.findMeetById(meetingId);

        if (user.isPresent() && meeting != null) {
            meetingUsers.setUser(user.get());
            meetingUsers.setMeeting(meeting);
            meetingUsersRepository.save(meetingUsers);
        }
    }
//Kullanıcının atanmış tüm toplantılarını döner.
    @Override
    public List<MeetingUsersResponseDTO> getMeetingByUserId(Long userId) {
        List<MeetingUsersResponseDTO> meetingList = new ArrayList<>();
        List<MeetingUsers> userMeetings = meetingUsersRepository.findByUser_Id(userId);

        for (int i = 0; i < userMeetings.size(); i++) {
            MeetingUsers meetingUsers = userMeetings.get(i);
            Meeting meeting = meetingUsers.getMeeting();

            MeetingUsersResponseDTO dto = new MeetingUsersResponseDTO();
            dto.setMeetingId(meeting.getId());
            dto.setMeetingDate(meeting.getMeetingDate());
            dto.setMeetingUrl(meeting.getMeetingUrl());
            dto.setMeetingNote(meeting.getMeetingNote());
            dto.setCreated_at(meetingUsers.getCreated_at());
            dto.setUpdated_at(meetingUsers.getUpdated_at());
            dto.setCreated_by(meetingUsers.getCreated_by());
            dto.setUpdated_by(meetingUsers.getUpdated_by());
            dto.setVersion(meetingUsers.getVersion());

// Toplantı katılımcılarını DTO listesine ekle
            List<MeetingUsers> participants = meetingUsersRepository.findByMeeting_Id(meeting.getId());
            List<MeetingPersonnelResponseDTO> personnelDTOList = new ArrayList<>();

            for (int j = 0; j < participants.size(); j++) {
                User user = participants.get(j).getUser();

                MeetingPersonnelResponseDTO personnelDTO = new MeetingPersonnelResponseDTO();
                personnelDTO.setId(user.getId());
                personnelDTO.setUsername(user.getUsername());
                personnelDTO.setRole(user.getRole());

                if (user instanceof Personnel) {
                    Personnel personnel = (Personnel) user;
                    personnelDTO.setFirstName(personnel.getFirstName());
                    personnelDTO.setLastName(personnel.getLastName());
                    personnelDTO.setEmail(personnel.getEmail());
                    personnelDTO.setPhone(personnel.getPhone());
                }
                else if (user instanceof Candidate) {
                    Candidate candidate = (Candidate) user;
                    personnelDTO.setFirstName(candidate.getFirstName());
                    personnelDTO.setLastName(candidate.getLastName());
                    personnelDTO.setEmail(candidate.getEmail());
                    personnelDTO.setPhone(candidate.getPhone());
                }

                personnelDTOList.add(personnelDTO);
            }

            dto.setPersonnel(personnelDTOList);
            dto.setUserId(userId);
            dto.setUserName(meetingUsers.getUser().getUsername());
            dto.setRole(meetingUsers.getUser().getRole());
            dto.setId(meetingUsers.getId());

            meetingList.add(dto);
        }

        return meetingList;
    }

    @Override
    public Page<MeetingUsersResponseDTO> getMeetingByUserId(Long userId, MeetingUsersFilterDTO filter, PaginationRequestDTO paginationRequest) {
        if (filter == null) {
            filter = new MeetingUsersFilterDTO();
        }
        filter.setUserId(userId);
        return findAll(filter, paginationRequest);
    }

    @Override
    protected void applyCustomFilters(BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof MeetingUsersFilterDTO filter) {
            builder.addContains("meeting.meetingNote", filter.getMeetingNote());
            builder.addEquals("user.id", filter.getUserId());
            if (filter.getDate() != null && !filter.getDate().isEmpty()) {
                try {
                    java.time.LocalDate filterDate = java.time.LocalDate.parse(filter.getDate());
                    java.time.LocalDateTime startOfDay = filterDate.atStartOfDay();
                    java.time.LocalDateTime endOfDay = filterDate.atTime(23, 59, 59);
                    builder.addDateRange("meeting.meetingDate", startOfDay, endOfDay);
                } catch (Exception e) {
                    try {
                        java.time.LocalDateTime filterDateTime = java.time.LocalDateTime.parse(filter.getDate());
                        builder.addEquals("meeting.meetingDate", filterDateTime);
                    } catch (Exception ignored) {}
                }
            }
            if (filter.getUrl() != null && !filter.getUrl().isEmpty()) {
                builder.addContains("meeting.meetingUrl", filter.getUrl());
            }
            if (filter.getFirstName() != null && !filter.getFirstName().isEmpty()) {
                builder.addContains("user.firstName", filter.getFirstName());
            }
            if (filter.getLastName() != null && !filter.getLastName().isEmpty()) {
                builder.addContains("user.lastName", filter.getLastName());
            }
        }
    }

    @Override
    public Page<MeetingUsersResponseDTO> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        Page<MeetingUsersResponseDTO> pageResult = super.findAll(filterDTO, paginationRequest);
        pageResult.forEach(dto -> {
            if (dto.getMeetingId() != null) {
                Meeting meeting = meetingService.findMeetById(dto.getMeetingId());
                if (meeting != null) {
                    dto.setMeetingDate(meeting.getMeetingDate());
                    dto.setMeetingUrl(meeting.getMeetingUrl());
                    dto.setMeetingNote(meeting.getMeetingNote());
                    List<MeetingUsers> participants = meetingUsersRepository.findByMeeting_Id(meeting.getId());
                    List<MeetingPersonnelResponseDTO> personnelDTOList = new ArrayList<>();
                    for (MeetingUsers mu : participants) {
                        User user = mu.getUser();
                        if (user != null) {
                            MeetingPersonnelResponseDTO personnelDTO = new MeetingPersonnelResponseDTO();
                            personnelDTO.setId(user.getId());
                            personnelDTO.setUsername(user.getUsername());
                            personnelDTO.setRole(user.getRole());
                            if (user instanceof Personnel personnel) {
                                personnelDTO.setFirstName(personnel.getFirstName());
                                personnelDTO.setLastName(personnel.getLastName());
                                personnelDTO.setEmail(personnel.getEmail());
                                personnelDTO.setPhone(personnel.getPhone());
                            } else if (user instanceof Candidate candidate) {
                                personnelDTO.setFirstName(candidate.getFirstName());
                                personnelDTO.setLastName(candidate.getLastName());
                                personnelDTO.setEmail(candidate.getEmail());
                                personnelDTO.setPhone(candidate.getPhone());
                            }
                            personnelDTOList.add(personnelDTO);
                        }
                    }
                    dto.setPersonnel(personnelDTOList);
                }
            }
        });
        // Stream ile ek filtre uygula
        List<MeetingUsersResponseDTO> filtered = pageResult.getContent();
        if (filterDTO instanceof MeetingUsersFilterDTO filter) {
            // personnelCount stream ile filtrele
            if (filter.getPersonnelCount() != null) {
                filtered = filtered.stream()
                    .filter(dto -> dto.getPersonnel() != null && dto.getPersonnel().size() == filter.getPersonnelCount())
                    .toList();
            }
            // attendeeNames (katılımcı adı/soyadı) ile filtrele
            if (filter.getAttendeeNames() != null && !filter.getAttendeeNames().isEmpty()) {
                String attendeeNamesLower = filter.getAttendeeNames().toLowerCase();
                filtered = filtered.stream()
                    .filter(dto -> dto.getPersonnel() != null && dto.getPersonnel().stream().anyMatch(
                        p -> (p.getFirstName() != null && p.getFirstName().toLowerCase().contains(attendeeNamesLower)) ||
                             (p.getLastName() != null && p.getLastName().toLowerCase().contains(attendeeNamesLower))
                    ))
                    .toList();
            }
            // meetingDateFrom ve meetingDateTo ile filtrele
            if (filter.getMeetingDateFrom() != null) {
                filtered = filtered.stream()
                    .filter(dto -> dto.getMeetingDate() != null && !dto.getMeetingDate().isBefore(filter.getMeetingDateFrom()))
                    .toList();
            }
            if (filter.getMeetingDateTo() != null) {
                filtered = filtered.stream()
                    .filter(dto -> dto.getMeetingDate() != null && !dto.getMeetingDate().isAfter(filter.getMeetingDateTo()))
                    .toList();
            }
        }
        // Yeni filtrelenmiş listeyi Page olarak döndür
        return new org.springframework.data.domain.PageImpl<>(filtered, pageResult.getPageable(), filtered.size());
    }
// MeetingUsers entity'sini kaydeder.
    public void save(MeetingUsers meetingUsers) {
        meetingUsersRepository.save(meetingUsers);
    }
// Kullanıcı ID ile MeetingUsers kayıtlarını döner.
    public List<MeetingUsers> findByUser_Id (Long id ) {
        return meetingUsersRepository.findByUser_Id(id);
    }
// Toplantı ID ile MeetingUsers kayıtlarını döner.
    public List<MeetingUsers> findByMeeting_Id (Long id ) {
        return meetingUsersRepository.findByMeeting_Id(id);
    }

    // Kullanıcıya atanmış toplantı sayısını döndürür
    public long countByUserId(Long userId) {
        return meetingUsersRepository.countByUser_Id(userId);
    }

    // Since a Meeting is unique to a candidate
    // Deletes the meeting and all the related meetingUsers entities
    public void deleteAllByCandidateId(Long id){
        List<MeetingUsers> meetingUsers = meetingUsersRepository.findByUser_Id(id);

        for(MeetingUsers user: meetingUsers){
            Meeting meeting = user.getMeeting();
            meetingUsersRepository.deleteAllByMeetingId(meeting.getId());
            meetingRepository.delete(meeting);
        }

    }
}
