package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.evaluation.dto.CandidateItemResultResponseDTO;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluation.mapper.EvaluationItemResultMapper;
import com.smartict.hr.app.evaluation.repository.EvaluationItemRepository;
import com.smartict.hr.app.evaluation.repository.EvaluationItemResultRepository;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.personnel.service.PersonnelServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EvaluationItemResultServiceImplTest {

    @Mock
    private EvaluationServiceImpl evaluationService;
    @Mock
    private EvaluationItemServiceImpl evaluationItemServiceImpl;
    @Mock
    private CandidateServiceImpl candidateService;
    @Mock
    private PersonnelServiceImpl personnelService;
    @Mock
    private EvaluationItemResultRepository evaluationItemResultRepository;
    @Mock
    private EvaluationItemResultMapper evaluationItemResultMapper;


    @InjectMocks
    private EvaluationItemResultServiceImpl evaluationItemResultService;

    private EvaluationItemResultRequest request;
    private Evaluation evaluation;
    private EvaluationItem evaluationItem;
    private Candidate candidate;
    private Personnel personnel;
    private EvaluationItemResult entity;
    private EvaluationItemResult savedEntity;
    private EvaluationItemResultResponse response;

    @BeforeEach
    void setUp() {
        request = new EvaluationItemResultRequest();
        request.setCandidateId(1L);
        request.setPersonnelId(2L);
        request.setEvaluationItemId(10L);
        request.setExpectedAnswer("expected");

        evaluation = new Evaluation();
        evaluation.setId(100L);
        evaluation.setCandidateId(1L);

        evaluationItem = new EvaluationItem();
        evaluationItem.setId(10L);

        candidate = new Candidate();
        candidate.setId(1L);

        personnel = new Personnel();
        personnel.setId(2L);

        entity = new EvaluationItemResult();
        savedEntity = new EvaluationItemResult();
        response = new EvaluationItemResultResponse();
    }

    @Test
    void create_ShouldReturnResponse() {
        // arrange
        when(evaluationService.readAll()).thenReturn(List.of(evaluation));
        when(evaluationService.findById(100L)).thenReturn(evaluation);
        when(evaluationItemServiceImpl.findById(10L)).thenReturn(evaluationItem);
        when(candidateService.findById(1L)).thenReturn(candidate);
        when(personnelService.findById(2L)).thenReturn(personnel);
        when(evaluationItemResultMapper.toEntity(request)).thenReturn(entity);
        when(evaluationItemResultRepository.save(entity)).thenReturn(savedEntity);
        when(evaluationItemResultMapper.toDto(savedEntity)).thenReturn(response);

        // act
        EvaluationItemResultResponse result = evaluationItemResultService.create(request);

        // assert
        assertNotNull(result);
        assertEquals(response, result);

        verify(evaluationService).readAll();
        verify(evaluationService).findById(100L);
        verify(evaluationItemServiceImpl).findById(10L);
        verify(candidateService).findById(1L);
        verify(personnelService).findById(2L);
        verify(evaluationItemResultRepository).save(entity);
        verify(evaluationItemResultMapper).toDto(savedEntity);

        assertEquals(evaluation, entity.getEvaluation());
        assertEquals(evaluationItem, entity.getEvaluationItem());
        assertEquals(candidate, entity.getCandidate());
        assertEquals(personnel, entity.getPersonnel());
        assertEquals("expected", entity.getExpectedAnswer());
    }


    @Test
    @DisplayName("findByEvaluationId should return results from repository")
    void testFindByEvaluationId() {
        EvaluationItemResult item1 = new EvaluationItemResult();
        item1.setId(10L);

        EvaluationItemResult item2 = new EvaluationItemResult();
        item2.setId(20L);

        List<EvaluationItemResult> items = List.of(item1, item2);

        when(evaluationItemResultRepository.findByEvaluationId(10L)).thenReturn(items);

        List<EvaluationItemResult> result = evaluationItemResultService.findByEvaluationId(10L);

        assertEquals(items, result);
        verify(evaluationItemResultRepository).findByEvaluationId(10L);
    }

    @Test
    void findByPersonnelId_ShouldReturnMappedResponses() {
        // arrange
        Long personnelId = 2L;

        Candidate candidate = new Candidate();
        candidate.setFirstName("Mehmet");
        candidate.setLastName("Yilmaz");

        EvaluationItem evaluationItem = new EvaluationItem();
        evaluationItem.setId(10L);
        evaluationItem.setTitle("Technical Skills");
        evaluationItem.setMaxScore(100);

        EvaluationItemResult entity = new EvaluationItemResult();
        entity.setId(1L);
        entity.setCandidate(candidate);
        entity.setEvaluationItem(evaluationItem);

        EvaluationItemResultResponse mappedResponse = new EvaluationItemResultResponse();
        when(evaluationItemResultRepository.findByPersonnelId(personnelId))
                .thenReturn(List.of(entity));
        when(evaluationItemResultMapper.toDto(entity))
                .thenReturn(mappedResponse);
        when(evaluationItemServiceImpl.getEvaluationGroupNameByItemId(10L))
                .thenReturn("Programming");

        // act
        List<EvaluationItemResultResponse> result =
                evaluationItemResultService.findByPersonnelId(personnelId);

        // assert
        assertEquals(1, result.size());
        EvaluationItemResultResponse response = result.get(0);

        assertEquals("Mehmet", response.getCandidateFirstName());
        assertEquals("Yilmaz", response.getCandidateLastName());
        assertEquals(100, response.getMaxScore());
        assertEquals("Programming", response.getEvaluationGroupName());
        assertEquals("Technical Skills", response.getEvaluationTitle());

        verify(evaluationItemResultRepository).findByPersonnelId(personnelId);
        verify(evaluationItemResultMapper).toDto(entity);
        verify(evaluationItemServiceImpl).getEvaluationGroupNameByItemId(10L);
    }

    @Test
    void testFindByCandidateId_ShouldReturnMappedResponses() {
        // arrange
        Long candidateId = 1L;

        EvaluationItemResult entity1 = new EvaluationItemResult();
        entity1.setId(101L);
        EvaluationItemResult entity2 = new EvaluationItemResult();
        entity2.setId(102L);

        EvaluationItemResultResponse dto1 = new EvaluationItemResultResponse();
        dto1.setId(101L);
        EvaluationItemResultResponse dto2 = new EvaluationItemResultResponse();
        dto2.setId(102L);

        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of(entity1, entity2));
        when(evaluationItemResultMapper.toDto(entity1)).thenReturn(dto1);
        when(evaluationItemResultMapper.toDto(entity2)).thenReturn(dto2);

        // act
        List<EvaluationItemResultResponse> result =
                evaluationItemResultService.findByCandidateId(candidateId);

        // assert
        assertEquals(2, result.size());
        assertEquals(101L, result.get(0).getId());
        assertEquals(102L, result.get(1).getId());

        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
        verify(evaluationItemResultMapper).toDto(entity1);
        verify(evaluationItemResultMapper).toDto(entity2);
    }

    @Test
    void testFindByCandidateId_ShouldReturnEmptyList_WhenNoResultsFound() {
        // arrange
        Long candidateId = 99L;
        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of());

        // act
        List<EvaluationItemResultResponse> result =
                evaluationItemResultService.findByCandidateId(candidateId);

        // assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
    }
    @Test
    void candidateEvaluationItems_ShouldReturnFilteredAndMappedResults() {
        // arrange
        Long candidateId = 1L;
        Long meetingId = 100L;

        Candidate candidate = new Candidate();
        candidate.setFirstName("Mehmet");
        candidate.setLastName("Yilmaz");

        EvaluationItem evaluationItem = new EvaluationItem();
        evaluationItem.setTitle("Technical Skills");
        evaluationItem.setMaxScore(100);

        EvaluationItemResult result1 = new EvaluationItemResult();
        result1.setId(1L);
        result1.setCandidate(candidate);
        result1.setEvaluationItem(evaluationItem);
        result1.setCandidateAnswer("Answer 1");
        result1.setNote("Good");
        result1.setResult(90);
        result1.setEvaluationQuestion("Question 1");
        result1.setMeetingId(100L); // matches meetingId

        EvaluationItemResult result2 = new EvaluationItemResult();
        result2.setId(2L);
        result2.setCandidate(candidate);
        result2.setEvaluationItem(evaluationItem);
        result2.setCandidateAnswer("Answer 2");
        result2.setNote("Average");
        result2.setResult(80);
        result2.setEvaluationQuestion("Question 2");
        result2.setMeetingId(101L); // Yilmazs not match meetingId

        when(candidateService.findById(candidateId)).thenReturn(candidate);
        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of(result1, result2));

        // act
        List<CandidateItemResultResponseDTO> responses =
                evaluationItemResultService.candidateEvaluationItems(candidateId, meetingId, null);

        // assert
        assertEquals(1, responses.size());
        CandidateItemResultResponseDTO response = responses.get(0);

        assertEquals(1L, response.getId());
        assertEquals("Technical Skills", response.getEvaluationTitle());
        assertEquals("Answer 1", response.getAnswer());
        assertEquals("Mehmet Yilmaz", response.getCandidateName());
        assertEquals("Good", response.getNote());
        assertEquals(90, response.getScore());
        assertEquals("Question 1", response.getQuestion());
        assertEquals(100, response.getMaxScore());

        // verify interactions
        verify(candidateService).findById(candidateId);
        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
    }
    @Test
    void testCandidateResultByAdmin_ShouldReturnMappedResponses() {
        // arrange
        Long candidateId = 1L;

        Candidate candidate = new Candidate();
        candidate.setFirstName("Mehmet");
        candidate.setLastName("Yilmaz");

        EvaluationItem evaluationItem = new EvaluationItem();
        evaluationItem.setId(10L);
        evaluationItem.setMaxScore(100);

        EvaluationItemResult entity = new EvaluationItemResult();
        entity.setId(1L);
        entity.setCandidate(candidate);
        entity.setEvaluationItem(evaluationItem);

        EvaluationItemResultResponse mappedResponse = new EvaluationItemResultResponse();

        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of(entity));
        when(evaluationItemResultMapper.toDto(entity))
                .thenReturn(mappedResponse);
        when(evaluationItemServiceImpl.getEvaluationGroupNameByItemId(10L))
                .thenReturn("Technical");

        // act
        List<EvaluationItemResultResponse> responses =
                evaluationItemResultService.candidateResultByAdmin(candidateId);

        // assert
        assertEquals(1, responses.size());
        EvaluationItemResultResponse response = responses.get(0);

        assertEquals("Mehmet", response.getCandidateFirstName());
        assertEquals("Yilmaz", response.getCandidateLastName());
        assertEquals(100, response.getMaxScore());
        assertEquals("Technical", response.getEvaluationGroupName());

        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
        verify(evaluationItemResultMapper).toDto(entity);
        verify(evaluationItemServiceImpl).getEvaluationGroupNameByItemId(10L);
    }

    @Test
    void getEvaluationItemResultIdsByCandidateId_ShouldReturnIds() {
        // arrange
        Long candidateId = 1L;

        Candidate candidate = new Candidate();
        candidate.setId(candidateId);

        EvaluationItemResult result1 = new EvaluationItemResult();
        result1.setId(101L);
        EvaluationItemResult result2 = new EvaluationItemResult();
        result2.setId(102L);

        when(candidateService.findById(candidateId)).thenReturn(candidate);
        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of(result1, result2));

        // act
        List<Long> ids = evaluationItemResultService.getEvaluationItemResultIdsByCandidateId(candidateId);

        // assert
        assertEquals(2, ids.size());
        assertTrue(ids.contains(101L));
        assertTrue(ids.contains(102L));

        verify(candidateService).findById(candidateId);
        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
    }

    @Test
    void getEvaluationItemResultIdsByCandidateId_ShouldReturnEmptyList_WhenNoResults() {
        // arrange
        Long candidateId = 99L;

        Candidate candidate = new Candidate();
        candidate.setId(candidateId);

        when(candidateService.findById(candidateId)).thenReturn(candidate);
        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of());

        // act
        List<Long> ids = evaluationItemResultService.getEvaluationItemResultIdsByCandidateId(candidateId);

        // assert
        assertNotNull(ids);
        assertTrue(ids.isEmpty());

        verify(candidateService).findById(candidateId);
        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
    }
    @Test
    void getByMeetingId_ShouldReturnMappedResponses() {
        // arrange
        Long meetingId = 100L;

        EvaluationItem evaluationItem1 = new EvaluationItem();
        evaluationItem1.setId(10L);
        evaluationItem1.setMaxScore(50);

        EvaluationItemResult result1 = new EvaluationItemResult();
        result1.setId(1L);
        result1.setEvaluationItem(evaluationItem1);

        EvaluationItemResult evaluationItemResult2 = new EvaluationItemResult();
        EvaluationItem evaluationItem2 = new EvaluationItem();
        evaluationItem2.setId(11L);
        evaluationItem2.setMaxScore(100);
        evaluationItemResult2.setId(2L);
        evaluationItemResult2.setEvaluationItem(evaluationItem2);

        EvaluationItemResultResponse dto1 = new EvaluationItemResultResponse();
        EvaluationItemResultResponse dto2 = new EvaluationItemResultResponse();

        when(evaluationItemResultRepository.findByMeetingId(meetingId))
                .thenReturn(List.of(result1, evaluationItemResult2));
        when(evaluationItemResultMapper.toDto(result1)).thenReturn(dto1);
        when(evaluationItemResultMapper.toDto(evaluationItemResult2)).thenReturn(dto2);
        when(evaluationItemServiceImpl.getEvaluationGroupNameByItemId(10L)).thenReturn("Group A");
        when(evaluationItemServiceImpl.getEvaluationGroupNameByItemId(11L)).thenReturn("Group B");

        // act
        ResponseEntity<List<EvaluationItemResultResponse>> responseEntity =
                evaluationItemResultService.getByMeetingId(meetingId);

        // assert
        List<EvaluationItemResultResponse> responses = responseEntity.getBody();
        assertNotNull(responses);
        assertEquals(2, responses.size());

        assertEquals("Group A", responses.get(0).getEvaluationGroupName());
        assertEquals(50, responses.get(0).getMaxScore());

        assertEquals("Group B", responses.get(1).getEvaluationGroupName());
        assertEquals(100, responses.get(1).getMaxScore());

        verify(evaluationItemResultRepository).findByMeetingId(meetingId);
        verify(evaluationItemResultMapper).toDto(result1);
        verify(evaluationItemResultMapper).toDto(evaluationItemResult2);
        verify(evaluationItemServiceImpl).getEvaluationGroupNameByItemId(10L);
        verify(evaluationItemServiceImpl).getEvaluationGroupNameByItemId(11L);
    }

    @Test
    void findByCandidateIdAsEntity_ShouldReturnEntityList() {
        // arrange
        Long candidateId = 1L;

        EvaluationItemResult result1 = new EvaluationItemResult();
        result1.setId(101L);
        EvaluationItemResult result2 = new EvaluationItemResult();
        result2.setId(102L);

        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of(result1, result2));

        // act
        List<EvaluationItemResult> results = evaluationItemResultService.findByCandidateIdAsEntity(candidateId);

        // assert
        assertNotNull(results);
        assertEquals(2, results.size());
        assertTrue(results.contains(result1));
        assertTrue(results.contains(result2));

        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
    }

    @Test
    void findByCandidateIdAsEntity_ShouldReturnEmptyList_WhenNoResults() {
        // arrange
        Long candidateId = 99L;

        when(evaluationItemResultRepository.findByCandidateId(candidateId))
                .thenReturn(List.of());

        // act
        List<EvaluationItemResult> results = evaluationItemResultService.findByCandidateIdAsEntity(candidateId);

        // assert
        assertNotNull(results);
        assertTrue(results.isEmpty());

        verify(evaluationItemResultRepository).findByCandidateId(candidateId);
    }








}