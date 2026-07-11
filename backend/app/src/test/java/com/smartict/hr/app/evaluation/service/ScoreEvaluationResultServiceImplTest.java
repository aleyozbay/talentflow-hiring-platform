package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultRequest;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.ScoreEvaluationResult;
import com.smartict.hr.app.evaluation.mapper.ScoreEvaluationResultMapper;
import com.smartict.hr.app.evaluation.repository.ScoreEvaluationResultRepository;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.personnel.service.PersonnelServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;


@ExtendWith(MockitoExtension.class)
class ScoreEvaluationResultServiceImplTest {

    @Mock
    private ScoreEvaluationResultRepository repository;

    @Mock
    private ScoreEvaluationResultMapper mapper;

    @Mock
    private EvaluationServiceImpl evaluationService;

    @Mock
    private CandidateServiceImpl candidateService;

    @Mock
    private PersonnelServiceImpl personnelService;

    @InjectMocks
    private ScoreEvaluationResultServiceImpl service;

    @Test
    @DisplayName("Creates score evaluation result successfully with candidate and personnel")
    void testCreate_WithCandidateAndPersonnel() {
        ScoreEvaluationResultRequest request = new ScoreEvaluationResultRequest();
        request.setEvaluationId(1L);
        request.setCandidateId(2L);
        request.setPersonnelId(3L);

        Evaluation evaluation = new Evaluation();
        Candidate candidate = new Candidate();
        Personnel personnel = new Personnel();

        ScoreEvaluationResult entity = new ScoreEvaluationResult();
        ScoreEvaluationResultResponse dto = new ScoreEvaluationResultResponse();

        when(evaluationService.findById(1L)).thenReturn(evaluation);
        when(candidateService.findById(2L)).thenReturn(candidate);
        when(personnelService.findById(3L)).thenReturn(personnel);
        when(mapper.toEntity(request)).thenReturn(entity);
        when(repository.save(entity)).thenReturn(entity);
        when(mapper.toDto(entity)).thenReturn(dto);

        ScoreEvaluationResultResponse result = service.create(request);

        assertNotNull(result);
        verify(evaluationService).findById(1L);
        verify(candidateService).findById(2L);
        verify(personnelService).findById(3L);
        verify(repository).save(entity);
        verify(mapper).toDto(entity);
        assertEquals(evaluation, entity.getEvaluation());
        assertEquals(candidate, entity.getCandidate());
        assertEquals(personnel, entity.getPersonnel());
    }

    @Test
    @DisplayName("Creates score evaluation result successfully with null candidate and personnel")
    void testCreate_WithNullCandidateAndPersonnel() {
        ScoreEvaluationResultRequest request = new ScoreEvaluationResultRequest();
        request.setEvaluationId(1L);
        request.setCandidateId(null);
        request.setPersonnelId(null);

        Evaluation evaluation = new Evaluation();
        ScoreEvaluationResult entity = new ScoreEvaluationResult();
        ScoreEvaluationResultResponse dto = new ScoreEvaluationResultResponse();

        when(evaluationService.findById(1L)).thenReturn(evaluation);
        when(mapper.toEntity(request)).thenReturn(entity);
        when(repository.save(entity)).thenReturn(entity);
        when(mapper.toDto(entity)).thenReturn(dto);

        ScoreEvaluationResultResponse result = service.create(request);

        assertNotNull(result);
        assertNull(entity.getCandidate());
        assertNull(entity.getPersonnel());
        assertEquals(evaluation, entity.getEvaluation());
    }

    @Test
    @DisplayName("Returns all score evaluation results for a given evaluation ID")
    void testFindByEvaluationId() {
        ScoreEvaluationResult r1 = new ScoreEvaluationResult();
        ScoreEvaluationResult r2 = new ScoreEvaluationResult();

        when(repository.findByEvaluationId(1L)).thenReturn(List.of(r1, r2));

        List<ScoreEvaluationResult> result = service.findByEvaluationId(1L);

        assertEquals(2, result.size());
        verify(repository).findByEvaluationId(1L);
    }
}