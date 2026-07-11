package com.smartict.hr.app.meetingUsers.service;

import static org.junit.jupiter.api.Assertions.*;



import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.app.meeting.repository.MeetingRepository;
import com.smartict.hr.app.meeting.service.MeetingServiceImpl;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersRequestDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingUsersResponseDTO;
import com.smartict.hr.app.meetingUsers.dto.MeetingPersonnelResponseDTO;
import com.smartict.hr.app.meetingUsers.entity.MeetingUsers;
import com.smartict.hr.app.meetingUsers.mapper.MeetingUsersMapper;
import com.smartict.hr.app.meetingUsers.repository.MeetingUsersRepository;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.service.UserService;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MeetingUsersServiceImplTest {

    @Mock
    private MeetingUsersRepository meetingUsersRepository;

    @Mock
    private MeetingRepository meetingRepository;

    @Mock
    private UserService userService;

    @Mock
    private MeetingServiceImpl meetingService;

    @Mock
    private MeetingUsersMapper mapper;

    @InjectMocks
    private MeetingUsersServiceImpl meetingUsersService;

    private User testUser;
    private Personnel testPersonnel;
    private Candidate testCandidate;
    private Meeting testMeeting;
    private MeetingUsers testMeetingUsers;

    @BeforeEach
    void setUp() {
        // Setup test data

        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setRole(EnumRole.ROLE_ADMIN);

        testPersonnel = new Personnel();
        testPersonnel.setId(2L);
        testPersonnel.setUsername("personnel");
        testPersonnel.setRole(EnumRole.ROLE_PERSONEL);
        testPersonnel.setFirstName("Mehmet");
        testPersonnel.setLastName("Yilmaz");
        testPersonnel.setEmail("mehmetyilmaz@gmail.com");
        testPersonnel.setPhone("05423343069");

        testCandidate = new Candidate();
        testCandidate.setId(3L);
        testCandidate.setUsername("candidate");
        testCandidate.setRole(EnumRole.ROLE_ADAY);
        testCandidate.setFirstName("Ayse");
        testCandidate.setLastName("Demir");
        testCandidate.setEmail("ayse.demir@gmail.com");
        testCandidate.setPhone("05425363612");

        testMeeting = new Meeting();
        testMeeting.setId(1L);
        testMeeting.setMeetingDate(LocalDateTime.now());
        testMeeting.setMeetingUrl("https://meeting.test.com");
        testMeeting.setMeetingNote("Test meeting");

        testMeetingUsers = new MeetingUsers();
        testMeetingUsers.setId(1L);
        testMeetingUsers.setUser(testUser);
        testMeetingUsers.setCreated_at(LocalDateTime.now());
        testMeetingUsers.setUpdated_at(LocalDateTime.now());
        testMeetingUsers.setCreated_by("admin");
        testMeetingUsers.setUpdated_by("admin");
        testMeetingUsers.setVersion(1);
    }

    @Test
    void assignUserToMeeting_ShouldSuccessfullyAssignUser() {
        // Arrange
        Long userId = 1L;
        Long meetingId = 1L;

        when(userService.findById(userId)).thenReturn(Optional.of(testUser));
        when(meetingService.findMeetById(meetingId)).thenReturn(testMeeting);
        when(meetingUsersRepository.save(any(MeetingUsers.class))).thenReturn(testMeetingUsers);

        // Act
        meetingUsersService.assignUserToMeeting(userId, meetingId);

        // Assert
        verify(userService).findById(userId);
        verify(meetingService).findMeetById(meetingId);
        verify(meetingUsersRepository).save(any(MeetingUsers.class));
    }

    @Test
    void getMeetingByUserId_ShouldReturnMeetingList_WithPersonnelParticipants() {
        // Arrange
        Long userId = 1L;

        MeetingUsers userMeeting = new MeetingUsers();
        userMeeting.setId(1L);
        userMeeting.setUser(testUser);
        userMeeting.setMeeting(testMeeting);
        userMeeting.setCreated_at(LocalDateTime.now());
        userMeeting.setUpdated_at(LocalDateTime.now());
        userMeeting.setCreated_by("admin");
        userMeeting.setUpdated_by("admin");
        userMeeting.setVersion(1);

        MeetingUsers participantMeeting = new MeetingUsers();
        participantMeeting.setUser(testPersonnel);

        when(meetingUsersRepository.findByUser_Id(userId))
                .thenReturn(Arrays.asList(userMeeting));
        when(meetingUsersRepository.findByMeeting_Id(testMeeting.getId()))
                .thenReturn(Arrays.asList(participantMeeting));

        // Act
        List<MeetingUsersResponseDTO> result = meetingUsersService.getMeetingByUserId(userId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        MeetingUsersResponseDTO dto = result.get(0);
        assertEquals(testMeeting.getId(), dto.getMeetingId());
        assertEquals(testMeeting.getMeetingDate(), dto.getMeetingDate());
        assertEquals(testMeeting.getMeetingUrl(), dto.getMeetingUrl());
        assertEquals(testMeeting.getMeetingNote(), dto.getMeetingNote());
        assertEquals(userId, dto.getUserId());
        assertEquals(testUser.getUsername(), dto.getUserName());
        assertEquals(testUser.getRole(), dto.getRole());

        // Verify participants
        List<MeetingPersonnelResponseDTO> personnel = dto.getPersonnel();
        assertNotNull(personnel);
        assertEquals(1, personnel.size());

        MeetingPersonnelResponseDTO personnelDTO = personnel.get(0);
        assertEquals(testPersonnel.getId(), personnelDTO.getId());
        assertEquals(testPersonnel.getUsername(), personnelDTO.getUsername());
        assertEquals(testPersonnel.getRole(), personnelDTO.getRole());
        assertEquals(testPersonnel.getFirstName(), personnelDTO.getFirstName());
        assertEquals(testPersonnel.getLastName(), personnelDTO.getLastName());
        assertEquals(testPersonnel.getEmail(), personnelDTO.getEmail());
        assertEquals(testPersonnel.getPhone(), personnelDTO.getPhone());

        verify(meetingUsersRepository).findByUser_Id(userId);
        verify(meetingUsersRepository).findByMeeting_Id(testMeeting.getId());
    }

    @Test
    void getMeetingByUserId_ShouldReturnMeetingList_WithCandidateParticipants() {
        // Arrange
        Long userId = 1L;

        MeetingUsers userMeeting = new MeetingUsers();
        userMeeting.setId(1L);
        userMeeting.setUser(testUser);
        userMeeting.setMeeting(testMeeting);
        userMeeting.setCreated_at(LocalDateTime.now());
        userMeeting.setUpdated_at(LocalDateTime.now());
        userMeeting.setCreated_by("admin");
        userMeeting.setUpdated_by("admin");
        userMeeting.setVersion(1);

        MeetingUsers participantMeeting = new MeetingUsers();
        participantMeeting.setUser(testCandidate);

        when(meetingUsersRepository.findByUser_Id(userId))
                .thenReturn(Arrays.asList(userMeeting));
        when(meetingUsersRepository.findByMeeting_Id(testMeeting.getId()))
                .thenReturn(Arrays.asList(participantMeeting));

        // Act
        List<MeetingUsersResponseDTO> result = meetingUsersService.getMeetingByUserId(userId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        MeetingUsersResponseDTO dto = result.get(0);
        List<MeetingPersonnelResponseDTO> personnel = dto.getPersonnel();
        assertNotNull(personnel);
        assertEquals(1, personnel.size());

        MeetingPersonnelResponseDTO candidateDTO = personnel.get(0);
        assertEquals(testCandidate.getId(), candidateDTO.getId());
        assertEquals(testCandidate.getUsername(), candidateDTO.getUsername());
        assertEquals(testCandidate.getRole(), candidateDTO.getRole());
        assertEquals(testCandidate.getFirstName(), candidateDTO.getFirstName());
        assertEquals(testCandidate.getLastName(), candidateDTO.getLastName());
        assertEquals(testCandidate.getEmail(), candidateDTO.getEmail());
        assertEquals(testCandidate.getPhone(), candidateDTO.getPhone());
    }

    @Test
    void getMeetingByUserId_ShouldReturnEmptyList_WhenNoMeetingsFound() {
        // Arrange
        Long userId = 1L;

        when(meetingUsersRepository.findByUser_Id(userId))
                .thenReturn(Arrays.asList());

        // Act
        List<MeetingUsersResponseDTO> result = meetingUsersService.getMeetingByUserId(userId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());

        verify(meetingUsersRepository).findByUser_Id(userId);
        verify(meetingUsersRepository, never()).findByMeeting_Id(anyLong());
    }

    @Test
    void save_ShouldCallRepositorySave() {
        // Arrange
        when(meetingUsersRepository.save(testMeetingUsers)).thenReturn(testMeetingUsers);

        // Act
        meetingUsersService.save(testMeetingUsers);

        // Assert
        verify(meetingUsersRepository).save(testMeetingUsers);
    }

    @Test
    void findByUser_Id_ShouldReturnMeetingUsersList() {
        // Arrange
        Long userId = 1L;
        List<MeetingUsers> expectedList = Arrays.asList(testMeetingUsers);

        when(meetingUsersRepository.findByUser_Id(userId)).thenReturn(expectedList);

        // Act
        List<MeetingUsers> result = meetingUsersService.findByUser_Id(userId);

        // Assert
        assertNotNull(result);
        assertEquals(expectedList.size(), result.size());
        assertEquals(expectedList, result);

        verify(meetingUsersRepository).findByUser_Id(userId);
    }

    @Test
    void findByMeeting_Id_ShouldReturnMeetingUsersList() {
        // Arrange
        Long meetingId = 1L;
        List<MeetingUsers> expectedList = Arrays.asList(testMeetingUsers);

        when(meetingUsersRepository.findByMeeting_Id(meetingId)).thenReturn(expectedList);

        // Act
        List<MeetingUsers> result = meetingUsersService.findByMeeting_Id(meetingId);

        // Assert
        assertNotNull(result);
        assertEquals(expectedList.size(), result.size());
        assertEquals(expectedList, result);

        verify(meetingUsersRepository).findByMeeting_Id(meetingId);
    }

    @Test
    void countByUserId_ShouldReturnCorrectCount() {
        // Arrange
        Long userId = 1L;
        long expectedCount = 5L;

        when(meetingUsersRepository.countByUser_Id(userId)).thenReturn(expectedCount);

        // Act
        long result = meetingUsersService.countByUserId(userId);

        // Assert
        assertEquals(expectedCount, result);
        verify(meetingUsersRepository).countByUser_Id(userId);
    }

    @Test
    void getMeetingByUserId_ShouldHandleMultipleMeetings() {
        // Arrange
        Long userId = 1L;

        Meeting meeting2 = new Meeting();
        meeting2.setId(2L);
        meeting2.setMeetingDate(LocalDateTime.now().plusDays(1));
        meeting2.setMeetingUrl("https://meeting2.test.com");
        meeting2.setMeetingNote("Second test meeting");

        MeetingUsers userMeeting1 = new MeetingUsers();
        userMeeting1.setId(1L);
        userMeeting1.setUser(testUser);
        userMeeting1.setMeeting(testMeeting);
        userMeeting1.setCreated_at(LocalDateTime.now());
        userMeeting1.setUpdated_at(LocalDateTime.now());
        userMeeting1.setCreated_by("admin");
        userMeeting1.setUpdated_by("admin");
        userMeeting1.setVersion(1);

        MeetingUsers userMeeting2 = new MeetingUsers();
        userMeeting2.setId(2L);
        userMeeting2.setUser(testUser);
        userMeeting2.setMeeting(meeting2);
        userMeeting2.setCreated_at(LocalDateTime.now());
        userMeeting2.setUpdated_at(LocalDateTime.now());
        userMeeting2.setCreated_by("admin");
        userMeeting2.setUpdated_by("admin");
        userMeeting2.setVersion(1);

        when(meetingUsersRepository.findByUser_Id(userId))
                .thenReturn(Arrays.asList(userMeeting1, userMeeting2));
        when(meetingUsersRepository.findByMeeting_Id(testMeeting.getId()))
                .thenReturn(Arrays.asList());
        when(meetingUsersRepository.findByMeeting_Id(meeting2.getId()))
                .thenReturn(Arrays.asList());

        // Act
        List<MeetingUsersResponseDTO> result = meetingUsersService.getMeetingByUserId(userId);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());

        verify(meetingUsersRepository).findByUser_Id(userId);
        verify(meetingUsersRepository).findByMeeting_Id(testMeeting.getId());
        verify(meetingUsersRepository).findByMeeting_Id(meeting2.getId());
    }
}