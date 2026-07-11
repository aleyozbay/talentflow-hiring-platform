package com.smartict.hr.app.meetingUsers.repository;

import com.smartict.hr.app.meetingUsers.dto.MeetingUsersRequestDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersResponseDTO;
import com.smartict.hr.app.meetingUsers.entity.MeetingUsers;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingUsersRepository extends BaseRepository<MeetingUsers> {
    List<MeetingUsers> findByUser_Id(Long userId);
    List<MeetingUsers> findByMeeting_Id(Long meetingId);
    long countByUser_Id(Long userId);
    void deleteAllByUserId(Long id);
    void deleteAllByMeetingId(Long id);
}
