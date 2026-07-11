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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;


import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MeetingServiceImplTest {
    @Mock private MeetingRepository meetingRepository;
    @Mock private CandidateServiceImpl candidateService;
    @Mock private PersonnelServiceImpl personnelService;
    @Mock private MeetingMapper meetingMapper;
    @Mock
    private MeetingUsersServiceImpl meetingUsersService;

    @InjectMocks
    private MeetingServiceImpl meetingService;

    private Meeting meeting;
    private Candidate candidate;
    private Personnel personnel;
    @BeforeEach
    void setUp() {


        meeting = new Meeting();
        meeting.setId(1L);
        meeting.setMeetingDate(LocalDateTime.now());
        meeting.setMeetingNote("Discussion");
        meeting.setMeetingUrl("http://localhost:8080/room/test");

        candidate = new Candidate();
        candidate.setId(10L);
        candidate.setUsername("candidateUser");

        personnel = new Personnel();
        personnel.setId(20L);
        personnel.setUsername("personnelUser");
    }


    @Test
    void testGenerateMeeting() {
        MeetingRequestDTO request = new MeetingRequestDTO();
        request.setMeetingDate(LocalDateTime.now());
        request.setMeetingNote("Team Meeting");
        request.setUserId(candidate.getId());
        request.setPersonnelIdList(List.of(personnel.getId()));

        when(candidateService.findById(candidate.getId())).thenReturn(candidate);
        when(personnelService.findById(personnel.getId())).thenReturn(personnel);
        when(meetingRepository.save(any(Meeting.class))).thenReturn(meeting);

        String url = meetingService.generateMeeting(request);

        assertTrue(url.startsWith("http://localhost:8080/room/meeting-"));
        verify(meetingRepository, times(1)).save(any(Meeting.class));
        verify(meetingUsersService, times(2)).save(any(MeetingUsers.class)); // 1 personnel + 1 candidate
    }


    @Test
    void testGetMeetingByUserId() {
        MeetingUsers mu = new MeetingUsers();
        mu.setMeeting(meeting);
        when(meetingUsersService.findByUser_Id(10L)).thenReturn(List.of(mu));

        List<Meeting> meetings = meetingService.getMeetingByUserId(10L);
        assertEquals(1, meetings.size());
        assertEquals(meeting, meetings.get(0));
    }


    @Test
    void testGetMeetingUrl() {
        when(meetingRepository.findById(1L)).thenReturn(Optional.of(meeting));
        String url = meetingService.getMeetingUrl(1L);
        assertEquals(meeting.getMeetingUrl(), url);
    }

    @Test
    void testGetMeetingUrl_NotFound() {
        when(meetingRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> meetingService.getMeetingUrl(999L));
    }


    @Test
    void testGetAllMeeting() {
        MeetingUsers mu = new MeetingUsers();
        mu.setUser(candidate);
        when(meetingRepository.findAll()).thenReturn(List.of(meeting));
        when(meetingUsersService.findByMeeting_Id(meeting.getId())).thenReturn(List.of(mu));

        List<MeetingResponseDTO> result = meetingService.getAllMeeting();

        assertEquals(1, result.size());
        assertEquals(meeting.getMeetingNote(), result.get(0).getMeetingNote());
        assertEquals(1, result.get(0).getPersonnelList().size());
    }


    @Test
    void testReadMeetingWithId() {
        MeetingUsers mu = new MeetingUsers();
        mu.setUser(candidate);
        when(meetingUsersService.findByMeeting_Id(1L)).thenReturn(List.of(mu));
        when(meetingRepository.findMeetingById(1L)).thenReturn(meeting);

        MeetingResponseDTO dto = meetingService.readMeetingWithId(1L);

        assertEquals(meeting.getMeetingNote(), dto.getMeetingNote());
        assertEquals(1, dto.getPersonnelList().size());
    }


    @Test
    void testUpdateMeeting() {
        MeetingRequestDTO request = new MeetingRequestDTO();
        request.setId(1L);
        request.setMeetingDate(LocalDateTime.now());
        request.setMeetingNote("Updated");
        request.setUserId(candidate.getId());
        request.setPersonnelIdList(List.of(personnel.getId()));

        MeetingUsers oldUser = new MeetingUsers();
        oldUser.setId(100L);
        oldUser.setMeeting(meeting);
        when(meetingUsersService.findByMeeting_Id(1L)).thenReturn(List.of(oldUser));
        when(personnelService.findById(personnel.getId())).thenReturn(personnel);
        when(candidateService.findById(candidate.getId())).thenReturn(candidate);
        when(meetingRepository.findMeetingById(1L)).thenReturn(meeting);
        when(meetingRepository.save(any(Meeting.class))).thenReturn(meeting);

        MeetingResponseDTO result = meetingService.updateMeeting(request);

        verify(meetingUsersService, times(1)).delete(oldUser.getId());
        verify(meetingUsersService, times(2)).save(any(MeetingUsers.class)); // personnel + candidate
        verify(meetingRepository, times(1)).save(meeting);
        assertEquals("Updated", result.getMeetingNote());
        assertEquals(2, result.getPersonnelList().size());
    }


    @Test
    void testFindMeetById() {
        when(meetingRepository.findById(1L)).thenReturn(Optional.of(meeting));
        Meeting found = meetingService.findMeetById(1L);
        assertEquals(meeting, found);
    }

}