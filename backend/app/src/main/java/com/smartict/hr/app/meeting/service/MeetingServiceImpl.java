package com.smartict.hr.app.meeting.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.meeting.dto.MeetingRequestDTO;
import com.smartict.hr.app.meeting.dto.MeetingResponseDTO;
import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.app.meeting.mapper.MeetingMapper;
import com.smartict.hr.app.meeting.repository.MeetingRepository;
import com.smartict.hr.app.meetingUsers.entity.MeetingUsers;
import com.smartict.hr.app.meetingUsers.service.MeetingUsersServiceImpl;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.personnel.service.PersonnelServiceImpl;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service("meeting")
public class MeetingServiceImpl extends BaseServiceImpl<Meeting, MeetingRequestDTO, MeetingResponseDTO> {

    private final MeetingRepository meetingRepository;
    private final CandidateServiceImpl candidateService;
    private final PersonnelServiceImpl personnelService;
    private final MeetingMapper meetingMapper;
    private final MeetingUsersServiceImpl meetingUsersService;

    private static final String jitsiBaseUrl = "http://localhost:8443/";

    public MeetingServiceImpl(MeetingRepository meetingRepository,
                              CandidateServiceImpl candidateService,
                              PersonnelServiceImpl personnelService,
                              MeetingMapper meetingMapper,
                              MeetingUsersServiceImpl meetingUsersService) {
        super(meetingRepository, meetingMapper);
        this.meetingRepository = meetingRepository;
        this.candidateService = candidateService;
        this.personnelService = personnelService;
        this.meetingMapper = meetingMapper;
        this.meetingUsersService = meetingUsersService;
    }

    @Override
    public List<MeetingResponseDTO> read() {
        return getAllMeeting();
    }
    public long getMeetingCount() {
        return meetingRepository.countByIsDeletedFalse();
    }


    // Yeni toplantı oluşturur, kullanıcı ile personel atamalarını yapar ve toplantı URL'sini döndürür.
    public String generateMeeting(MeetingRequestDTO meetingRequest) {
        String uniqueRoom = "meeting-" + UUID.randomUUID();
        String meetingUrl = jitsiBaseUrl + uniqueRoom;

        Meeting meeting = new Meeting();
        meeting.setMeetingDate(meetingRequest.getMeetingDate());
        meeting.setMeetingNote(meetingRequest.getMeetingNote());
        meeting.setMeetingUrl(meetingUrl);
        meetingRepository.save(meeting);


        System.out.println(meetingRequest.getPersonnelIdList());

        for(int i=0;i<meetingRequest.getPersonnelIdList().size();i++) {
            MeetingUsers meetingUsers  = new MeetingUsers();
            meetingUsers.setMeeting(meeting);
            Personnel user = personnelService.findById(meetingRequest.getPersonnelIdList().get(i));
            meetingUsers.setUser(user);
            meetingUsersService.save(meetingUsers);
        }

        MeetingUsers meetingUsers  = new MeetingUsers();
        meetingUsers.setMeeting(meeting);
        Candidate user = candidateService.findById(meetingRequest.getUserId());
        meetingUsers.setUser(user);
        meetingUsersService.save(meetingUsers);

        return meetingUrl;
    }

// Belirli bir kullanıcının toplantılarını getirir.
    public List<Meeting> getMeetingByUserId(Long userId) {
        List<MeetingUsers> meetingUsers = meetingUsersService.findByUser_Id(userId);
        return meetingUsers.stream()
                .map(MeetingUsers::getMeeting)
                .collect(Collectors.toList());
    }
//* Belirli bir toplantının URL'sini getirir.
    public String getMeetingUrl(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        return meeting.getMeetingUrl();
    }
   // Sistemdeki tüm toplantıları listeler ve DTO olarak döndürür.
            //Toplantılar tarih sırasına göre sıralanır.
    public List<MeetingResponseDTO> getAllMeeting() {
        List<MeetingResponseDTO> meetingResponseDTOs =  new ArrayList<>();

        List<Meeting> all = meetingRepository.findAll();

        List<Meeting> sortedMeetings = all.stream()
                .sorted(Comparator.comparing(Meeting::getMeetingDate))
                .collect(Collectors.toList());

        for(Meeting meeting : sortedMeetings) {
            MeetingResponseDTO mDto = new MeetingResponseDTO();

            mDto.setId(meeting.getId());
            mDto.setMeetingDate(meeting.getMeetingDate());
            mDto.setMeetingNote(meeting.getMeetingNote());
            mDto.setMeetingUrl(meeting.getMeetingUrl());

            List<MeetingUsers> meetingUsers = meetingUsersService.findByMeeting_Id(meeting.getId());
            List<User> users = new ArrayList<>();
            for (MeetingUsers user: meetingUsers) {
                users.add(user.getUser());
            }
            mDto.setPersonnelList(users);

            meetingResponseDTOs.add(mDto);
        }

        return meetingResponseDTOs;
    }
//Belirli bir toplantıyı ID ile getirir ve kullanıcı listesi ile DTO oluşturur.
    public MeetingResponseDTO readMeetingWithId(Long meetingId) {

        List<MeetingUsers> meetingUsersList = meetingUsersService.findByMeeting_Id(meetingId);

        List<User> personnel = new ArrayList<>();
        for (MeetingUsers mu : meetingUsersList) {
            if (mu.getUser() != null) {
                personnel.add(mu.getUser());
            }
        }

        MeetingResponseDTO dto = new MeetingResponseDTO();
        Meeting meeting = meetingRepository.findMeetingById(meetingId);
        dto.setId(meeting.getId());
        dto.setMeetingNote(meeting.getMeetingNote());
        dto.setMeetingUrl(meeting.getMeetingUrl());
        dto.setMeetingDate(meeting.getMeetingDate());
        dto.setPersonnelList(personnel);

        return dto;
    }

//Belirli bir toplantıyı günceller ve kullanıcı/personel atamalarını yeniden oluşturur.
    public MeetingResponseDTO updateMeeting(MeetingRequestDTO dto) {

    List<MeetingUsers> meetingUsersList = meetingUsersService.findByMeeting_Id(dto.getId());
    List<MeetingUsers> meetingUsersUpdated = new ArrayList<>();
    List<User> users = new ArrayList<>();
// Eski kullanıcıları siler.
    for(int i=0;i<meetingUsersList.size();i++) {
        meetingUsersService.delete(meetingUsersList.get(i).getId());
    }
        // Personel ekleme
        if (dto.getPersonnelIdList() != null) {
            for(Long personnelId : dto.getPersonnelIdList()) {
                MeetingUsers meetingUsers = new MeetingUsers();
                meetingUsers.setUser(personnelService.findById(personnelId));
                meetingUsers.setMeeting(meetingRepository.findMeetingById(dto.getId()));
                meetingUsersService.save(meetingUsers);
                users.add(meetingUsers.getUser());
            }
        }
        // Aday ekleme
        if (dto.getUserId() != null) {
            MeetingUsers candidateMeetingUser = new MeetingUsers();
            Candidate candidate = candidateService.findById(dto.getUserId());
            candidateMeetingUser.setUser(candidate);
            candidateMeetingUser.setMeeting(meetingRepository.findMeetingById(dto.getId()));
            meetingUsersService.save(candidateMeetingUser);
            users.add(candidate);
        }
        // Toplantı bilgilerini güncelle
        Meeting meeting = meetingRepository.findMeetingById(dto.getId());
        meeting.setMeetingNote(dto.getMeetingNote());
        meeting.setMeetingDate(dto.getMeetingDate());
        meetingRepository.save(meeting);

        MeetingResponseDTO meetingResponseDTO = new MeetingResponseDTO();
        meetingResponseDTO.setId(meeting.getId());
        meetingResponseDTO.setCreated_at(meeting.getCreated_at());
        meetingResponseDTO.setUpdated_at(meeting.getUpdated_at());
        meetingResponseDTO.setCreated_by(meeting.getCreated_by());
        meetingResponseDTO.setUpdated_by(meeting.getUpdated_by());
        meetingResponseDTO.setVersion(meeting.getVersion());
        meetingResponseDTO.setDeleted(meeting.isDeleted());
        meetingResponseDTO.setMeetingUrl(meeting.getMeetingUrl());
        meetingResponseDTO.setMeetingNote(meeting.getMeetingNote());
        meetingResponseDTO.setMeetingDate(meeting.getMeetingDate());
        meetingResponseDTO.setPersonnelList(users);

        return meetingResponseDTO;
    }
    // Toplantıyı ID ile getirir.
    public Meeting findMeetById(Long id) {
        if (id == null) return null;
        return meetingRepository.findById(id).orElse(null);
    }
    // Sistemdeki tüm toplantıları pagination ile listeler ve DTO olarak döndürür.
    public Page<MeetingResponseDTO> findAllWithPagination(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("meetingDate").ascending());
        Page<Meeting> meetingPage = meetingRepository.findAll(pageable);
        List<MeetingResponseDTO> dtos = meetingPage.getContent().stream().map(meeting -> {
            MeetingResponseDTO mDto = new MeetingResponseDTO();
            mDto.setId(meeting.getId());
            mDto.setMeetingDate(meeting.getMeetingDate());
            mDto.setMeetingNote(meeting.getMeetingNote());
            mDto.setMeetingUrl(meeting.getMeetingUrl());
            List<MeetingUsers> meetingUsers = meetingUsersService.findByMeeting_Id(meeting.getId());
            List<User> users = meetingUsers.stream().map(MeetingUsers::getUser).collect(Collectors.toList());
            mDto.setPersonnelList(users);
            return mDto;
        }).collect(Collectors.toList());
        return new PageImpl<>(dtos, pageable, meetingPage.getTotalElements());
    }
    @Override
    public Page<MeetingResponseDTO> findAll(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest) {
        // Base class logic handles filtering and pagination
        Page<MeetingResponseDTO> pageResult = super.findAll(baseFilter, paginationRequest);

        // Populate personnelList for each meeting
        pageResult.forEach(mDto -> {
            List<MeetingUsers> meetingUsers = meetingUsersService.findByMeeting_Id(mDto.getId());
            List<User> users = meetingUsers.stream().map(MeetingUsers::getUser).collect(Collectors.toList());
            mDto.setPersonnelList(users);
        });

        // Optional: Post-filtering for attendeeNames if provided
        if (baseFilter instanceof com.smartict.hr.app.meeting.dto.MeetingFilterDTO filter && filter.getAttendeeNames() != null && !filter.getAttendeeNames().trim().isEmpty()) {
            String filterAttendee = filter.getAttendeeNames().toLowerCase().trim();
            List<MeetingResponseDTO> filteredList = pageResult.getContent().stream()
                    .filter(dto -> {
                        if (dto.getPersonnelList() == null) return false;
                        return dto.getPersonnelList().stream()
                                .anyMatch(u -> {
                                    String fName = "";
                                    String lName = "";
                                    if (u instanceof com.smartict.hr.app.personnel.entity.Personnel p) {
                                        fName = p.getFirstName();
                                        lName = p.getLastName();
                                    } else if (u instanceof com.smartict.hr.app.candidate.entity.Candidate c) {
                                        fName = c.getFirstName();
                                        lName = c.getLastName();
                                    }
                                    String fullName = ((fName != null ? fName : "") + " " + (lName != null ? lName : "")).toLowerCase();
                                    return fullName.contains(filterAttendee);
                                });
                    })
                    .collect(Collectors.toList());
            
            return new PageImpl<>(filteredList, pageResult.getPageable(), pageResult.getTotalElements());
        }

        return pageResult;
    }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof com.smartict.hr.app.meeting.dto.MeetingFilterDTO filter) {
            // Apply topic filter to meetingNote field
            if (filter.getTopic() != null && !filter.getTopic().trim().isEmpty()) {
                builder.addContains("meetingNote", filter.getTopic());
            }
            // Apply meetingNote filter if specifically provided
            if (filter.getMeetingNote() != null && !filter.getMeetingNote().trim().isEmpty()) {
                builder.addContains("meetingNote", filter.getMeetingNote());
            }
            // Apply url filter
            if (filter.getUrl() != null && !filter.getUrl().trim().isEmpty()) {
                builder.addContains("meetingUrl", filter.getUrl());
            }
            // Apply date range filter
            if (filter.getMeetingDateFrom() != null || filter.getMeetingDateTo() != null) {
                builder.addDateRange("meetingDate", filter.getMeetingDateFrom(), filter.getMeetingDateTo());
            }
        }
    }

    @Override
    public List<MeetingResponseDTO> readForExport() {
        // Eğer bir id parametresi olsaydı, sadece o id'ye ait toplantıyı döndürürdük.
        // ExportController'da id ile filtreleme için readByIds kullanılacak.
        // Bu metot, tüm toplantıları döndürmek yerine, id ile filtreleme için kullanılacak.
        // Ancak burada id parametresi yok, bu yüzden tüm toplantıları döndürmek yerine, boş liste dönmek yerine, read() ile dönen tüm toplantıları döndürelim.
        return getAllMeeting();
    }

}
