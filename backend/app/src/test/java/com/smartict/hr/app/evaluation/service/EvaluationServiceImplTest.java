package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.evaluation.dto.EvaluationItemResultResponse;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultRequest;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluation.repository.EvaluationRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EvaluationServiceImplTest {

    @Mock
    private EvaluationRepository evaluationRepository;

    @Mock
    private EvaluationItemResultServiceImpl evaluationItemResultService;

    @Mock
    private EvaluationItemServiceImpl evaluationItemService;

    @Mock
    private ScoreEvaluationResultServiceImpl scoreEvaluationResultService;

    @InjectMocks
    private EvaluationServiceImpl service;

    @Test
    @DisplayName("Finds evaluation by ID successfully")
    void testFindById_Success() {
        Evaluation eval = new Evaluation();
        eval.setId(1L);

        when(evaluationRepository.findById(1L)).thenReturn(Optional.of(eval));

        Evaluation result = service.findById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    @DisplayName("Throws EntityNotFoundException when evaluation ID not found")
    void testFindById_NotFound() {
        when(evaluationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> service.findById(99L));
    }

    @Test
    @DisplayName("Calculates sum of item results correctly")
    void testSumItemResultsScoreByEvaluationId() {
        Long evalId = 1L;
        when(evaluationRepository.findById(evalId)).thenReturn(Optional.of(new Evaluation()));

        EvaluationItemResult r1 = new EvaluationItemResult();
        r1.setResult(10);
        EvaluationItemResult r2 = new EvaluationItemResult();
        r2.setResult(20);
        EvaluationItemResult r3 = new EvaluationItemResult();
        r3.setResult(null); // should be ignored

        when(evaluationItemResultService.findByEvaluationId(evalId))
                .thenReturn(List.of(r1, r2, r3));

        int sum = service.sumItemResultsScoreByEvaluationId(evalId);

        assertEquals(30, sum);
    }

    @Test
    @DisplayName("Calculates score evaluation result successfully")
    void testCalcScoreEvaluationResult() {
        Long evalId = 1L;
        when(evaluationRepository.findById(evalId)).thenReturn(Optional.of(new Evaluation()));

        EvaluationItemResult r1 = new EvaluationItemResult();
        r1.setResult(10);
        r1.setCandidate(new com.smartict.hr.app.candidate.entity.Candidate());
        r1.getCandidate().setId(2L);
        r1.setPersonnel(new com.smartict.hr.app.personnel.entity.Personnel());
        r1.getPersonnel().setId(3L);

        when(evaluationItemResultService.findByEvaluationId(evalId)).thenReturn(List.of(r1));

        ScoreEvaluationResultResponse response = new ScoreEvaluationResultResponse();
        when(scoreEvaluationResultService.create(any(ScoreEvaluationResultRequest.class)))
                .thenReturn(response);

        ScoreEvaluationResultResponse result = service.CalcScoreEvaluationResult(evalId);

        assertNotNull(result);
        verify(scoreEvaluationResultService).create(any(ScoreEvaluationResultRequest.class));
    }

    @Test
    @DisplayName("Reads total evaluation count")
    void testReadAllCount() {
        when(evaluationRepository.findAll()).thenReturn(List.of(new Evaluation(), new Evaluation()));

        int count = service.readAllCount();

        assertEquals(2, count);
    }

    @Test
    @DisplayName("Reads all evaluations")
    void testReadAll() {
        Evaluation e1 = new Evaluation();
        Evaluation e2 = new Evaluation();
        when(evaluationRepository.findAll()).thenReturn(List.of(e1, e2));

        List<Evaluation> result = service.readAll();

        assertEquals(2, result.size());
    }

    @Test
    @DisplayName("Gets results by candidate ID with correct maxScore and title")
    void testGetResultsByCandidateId() {
        Long candidateId = 1L;

        EvaluationItemResultResponse resp = new EvaluationItemResultResponse();
        resp.setEvaluationItemId(10L);

        when(evaluationItemResultService.findByCandidateId(candidateId))
                .thenReturn(List.of(resp));

        var item = new com.smartict.hr.app.evaluation.entity.EvaluationItem();
        item.setMaxScore(100);
        item.setTitle("Test Item");

        when(evaluationItemService.findById(10L)).thenReturn(item);

        List<EvaluationItemResultResponse> results = service.getResultsByCandidateId(candidateId);

        assertEquals(1, results.size());
        assertEquals(100, results.get(0).getMaxScore());
        assertEquals("Test Item", results.get(0).getEvaluationTitle());
    }
}