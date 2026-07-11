package com.smartict.hr.app.meetingUsers.controller;

import com.smartict.hr.app.meetingUsers.dto.MeetingUsersFilterDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersRequestDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersResponseDTO;
import com.smartict.hr.app.meetingUsers.service.MeetingUsersService;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/meetingUsers")
public class MeetingUsersController extends BaseController<MeetingUsersRequestDTO, MeetingUsersResponseDTO> {

    private final MeetingUsersService meetingUsersService;

    public MeetingUsersController(BaseService<MeetingUsersRequestDTO, MeetingUsersResponseDTO> service, MeetingUsersService meetingUsersService) {
        super(service);
        this.meetingUsersService = meetingUsersService;
    }

    /*Front-end'den gelen userId listesi ve meetingId ile kullanıcıları toplantıya atar.
            * Sadece atanan kullanıcılar ilgili toplantıya erişebilir */
    @PostMapping("/assign")
    public ResponseEntity<String> assignUserToMeeting(@RequestBody MeetingUsersRequestDTO request) {
        meetingUsersService.assignUserToMeeting(request.getUserId(), request.getMeetingId());
        return ResponseEntity.ok("User assigned successfully");
    }

    /* Belirli bir kullanıcıya atanmış toplantıları getirir.
      "Toplantılarım" sayfasında kullanıcıya atanmış toplantılar bu metod ile listelenir. */
    @GetMapping("/getMeetingById/{userId}")
    public ResponseEntity<Page<MeetingUsersResponseDTO>> getMeetingById(
            @PathVariable Long userId,
            @ModelAttribute PaginationRequestDTO paginationRequest,
            @ModelAttribute MeetingUsersFilterDTO filterDTO
    ) {
        return ResponseEntity.ok(meetingUsersService.getMeetingByUserId(userId, filterDTO, paginationRequest));
    }
}
