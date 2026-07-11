package com.smartict.hr.app.meeting.controller;

import com.smartict.hr.app.meeting.dto.MeetingRequestDTO;
import com.smartict.hr.app.meeting.dto.MeetingResponseDTO;
import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.app.meeting.mapper.MeetingMapper;
import com.smartict.hr.app.meeting.repository.MeetingRepository;
import com.smartict.hr.app.meeting.service.MeetingServiceImpl;
import com.smartict.hr.app.meetingUsers.entity.MeetingUsers;
import com.smartict.hr.app.meetingUsers.repository.MeetingUsersRepository;
import com.smartict.hr.app.meetingUsers.service.MeetingUsersServiceImpl;
import com.smartict.hr.app.personnel.repository.PersonnelRepository;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/meeting")
public class MeetingController extends BaseController<MeetingRequestDTO, MeetingResponseDTO> {

    private final MeetingServiceImpl meetingService;
    private final MeetingUsersServiceImpl meetingUsersService;
    private final MeetingUsersRepository meetingUsersRepository;
    private final MeetingMapper meetingMapper;
    private final MeetingRepository meetingRepository;
    private final PersonnelRepository personnelRepository;

    public MeetingController(MeetingServiceImpl meetingService, MeetingUsersServiceImpl meetingUsersService, MeetingUsersRepository meetingUsersRepository, MeetingMapper meetingMapper, MeetingRepository meetingRepository, PersonnelRepository personnelRepository) {
        super(meetingService);
        this.meetingService = meetingService;
        this.meetingUsersService = meetingUsersService;
        this.meetingUsersRepository = meetingUsersRepository;
        this.meetingMapper = meetingMapper;
        this.meetingRepository = meetingRepository;
        this.personnelRepository = personnelRepository;
    }

    // 1. Toplantı oluşturma
    @PostMapping("/generate")
    public ResponseEntity<String> generateMeeting(@RequestBody MeetingRequestDTO meetingRequest) {
        String url = meetingService.generateMeeting(meetingRequest);
        return ResponseEntity.ok(url);
    }

    // 2. Kullanıcının toplantısını getirme
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<MeetingResponseDTO>> getMeetings(@PathVariable Long userId) {
        List<Meeting> meetings = meetingService.getMeetingByUserId(userId);
        return ResponseEntity.ok(meetingMapper.toDto(meetings));
    }

    // 3. Toplantıya katılım URL'si
    @GetMapping("/{meetingId}/url")
    public ResponseEntity<String> getMeetingUrl(@PathVariable Long meetingId) {
        return ResponseEntity.ok(meetingService.getMeetingUrl(meetingId));
    }

    //Meeting ana liste gösterimi (pagination ile uyumlu)
    @GetMapping("/readAllWithPaginations")
    public ResponseEntity<?> readAllWithPagination(
            @ModelAttribute com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest,
            @ModelAttribute com.smartict.hr.app.meeting.dto.MeetingFilterDTO filterDTO) {
        if (filterDTO == null) {
            filterDTO = new com.smartict.hr.app.meeting.dto.MeetingFilterDTO();
        }
        return ResponseEntity.ok(meetingService.findAll(filterDTO, paginationRequest));
    }

    //Meeting bilgileri görüntüleme için
    @Override
    public MeetingResponseDTO read(Long id) {
        return meetingService.readMeetingWithId(id);
    }

    //Meeting bilgileri update oldugunda
    @Override
    public MeetingResponseDTO update(MeetingRequestDTO dto) {
        return meetingService.updateMeeting(dto);
    }


}