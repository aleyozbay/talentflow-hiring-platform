package com.smartict.hr.app.meeting.repository;

import com.smartict.hr.app.meeting.dto.MeetingRequestDTO;
import com.smartict.hr.app.meeting.dto.MeetingResponseDTO;
import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingRepository extends BaseRepository<Meeting> {
    Optional<Meeting> findById(Long id);
    long countByIsDeletedFalse();
    Meeting findMeetingById(Long id);
}
