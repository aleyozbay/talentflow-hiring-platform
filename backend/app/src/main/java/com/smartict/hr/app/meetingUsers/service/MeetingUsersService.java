package com.smartict.hr.app.meetingUsers.service;

import com.smartict.hr.app.meetingUsers.dto.MeetingUsersFilterDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersRequestDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersResponseDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseService;
import org.springframework.data.domain.Page;
import java.util.List;

public interface MeetingUsersService extends BaseService<MeetingUsersRequestDTO, MeetingUsersResponseDTO> {
    Page<MeetingUsersResponseDTO> getMeetingByUserId(Long userId, MeetingUsersFilterDTO filter, PaginationRequestDTO paginationRequest);
    List<MeetingUsersResponseDTO> getMeetingByUserId(Long userId);
    void assignUserToMeeting(Long userId, Long meetingId);
    void deleteAllByCandidateId(Long id);
}
