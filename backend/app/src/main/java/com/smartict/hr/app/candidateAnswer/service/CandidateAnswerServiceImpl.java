package com.smartict.hr.app.candidateAnswer.service;

import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerRequest;
import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerResponse;
import com.smartict.hr.app.candidateAnswer.entity.CandidateAnswer;
import com.smartict.hr.app.candidateAnswer.mapper.CandidateAnswerMapper;
import com.smartict.hr.app.candidateAnswer.repository.CandidateAnswerRepository;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.service.AnswerServiceImpl;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.exam.service.ExamServiceImpl;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.service.QuestionServiceImpl;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service("candidateanswer")
@Transactional
public class CandidateAnswerServiceImpl
        extends BaseServiceImpl<CandidateAnswer,
        CandidateAnswerRequest,
        CandidateAnswerResponse> {

    private final CandidateAnswerRepository candidateAnswerRepository;
    private final CandidateAnswerMapper     mapper;
    private final CandidateServiceImpl      candidateService;
    private final ExamServiceImpl           examService;
    private final QuestionServiceImpl       questionService;
    private final AnswerServiceImpl         answerService;

    public CandidateAnswerServiceImpl(CandidateAnswerRepository candidateAnswerRepository,
                                      CandidateAnswerMapper     mapper,
                                      CandidateServiceImpl      candidateService,
                                      @Lazy ExamServiceImpl           examService,
                                      @Lazy QuestionServiceImpl       questionService,
                                      @Lazy AnswerServiceImpl         answerService) {
        super(candidateAnswerRepository, mapper);
        this.candidateAnswerRepository = candidateAnswerRepository;
        this.mapper                    = mapper;
        this.candidateService          = candidateService;
        this.examService               = examService;
        this.questionService           = questionService;
        this.answerService             = answerService;
    }

    // Verilen ID'ye göre adayın cevabını getirir, bulunamadığı durumda bulunamadı hatası fırlatır
    public CandidateAnswer findById(Long id) {
        return candidateAnswerRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "CandidateAnswer not found: " + id));
    }

    // CandidateAnswerRequest’ten gelen bilgilerle yeni bir CandidateAnswer oluşturur, ilgili aday, sınav, soru ve cevap entity’leriyle ilişkilendirip kaydeder
    @Override
    public CandidateAnswerResponse create(CandidateAnswerRequest req) {
        // Adayın aynı soruya daha önce verdiği cevap var mı kontrol et
        Optional<CandidateAnswer> existingAnswer = candidateAnswerRepository
                .findByCandidateIdAndExamIdAndQuestionId(req.getCandidateId(), req.getExamId(), req.getQuestionId());

        CandidateAnswer entity;
        if (existingAnswer.isPresent()) {
            // Varsa mevcut olanı güncelle
            entity = existingAnswer.get();
        } else {
            // Yoksa yeni bir entity oluştur
            entity = mapper.toEntity(req);
            Candidate candidate = candidateService.findById(req.getCandidateId());
            Exam      exam      = examService.findExamById(req.getExamId());
            Question  question  = questionService.findById(req.getQuestionId());
            entity.setCandidate(candidate);
            entity.setExam(exam);
            entity.setQuestion(question);
        }

        // Cevap seçeneğini bul
        Answer answer = (req.getAnswerId() != null)
                ? answerService.findById(req.getAnswerId())
                : null;

        // Alanları güncelle
        entity.setAnswer(answer);
        entity.setIsSelected(req.getIsSelected());
        entity.setTextAnswer(req.getTextAnswer());

        return mapper.toDto(candidateAnswerRepository.save(entity));
    }

    // Belirli bir adaya ve sınava ait tüm CandidateAnswer kayıtlarını döner
    public List<CandidateAnswer> findAllByCandidateIdAndExamId(Long candidateId, Long examId) {
        return candidateAnswerRepository.findAllByCandidateIdAndExamId(candidateId, examId);
    }

}
