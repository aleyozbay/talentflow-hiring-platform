package com.smartict.hr.app.examAssign.service;

import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.app.application.repository.ApplicationRepository;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.answer.service.AnswerService;
import com.smartict.hr.app.exam.service.ExamService;
import com.smartict.hr.app.examAssign.dto.ExamAssignFilterDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignRequestDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.app.examAssign.mapper.ExamAssignMapper;
import com.smartict.hr.app.examAssign.repository.ExamAssignRepository;
import com.smartict.hr.app.question.service.QuestionExamListService;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.service.UserService;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.transaction.Transactional;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service("examassign")
@Transactional
public class ExamAssignServiceImpl extends BaseServiceImpl<ExamAssign, ExamAssignRequestDTO, ExamAssignResponseDTO> implements ExamAssignService {

    private final ExamAssignRepository examAssignRepository;
    private final ExamService examService;
    private final AnswerService answerService;
    private final ExamAssignMapper examAssignMapper;
    private final CandidateServiceImpl candidateServiceImpl;
    private final QuestionExamListService questionExamListService;
    private final UserService userService;
    private final ApplicationRepository applicationRepository;

    public ExamAssignServiceImpl(
            ExamAssignRepository examAssignRepository,
            AnswerService answerService,
            ExamAssignMapper examAssignMapper,
            UserService userService,
            ApplicationRepository applicationRepository,
            @Lazy CandidateServiceImpl candidateServiceImpl,
            @Lazy ExamService examService,
            QuestionExamListService questionExamListService) {
        super(examAssignRepository, examAssignMapper);
        this.examAssignRepository = examAssignRepository;
        this.userService=userService;
        this.answerService = answerService;
        this.applicationRepository = applicationRepository;
        this.examAssignMapper = examAssignMapper;
        this.candidateServiceImpl = candidateServiceImpl;
        this.examService = examService;
        this.questionExamListService = questionExamListService;

    }

    // Bu sınav atanabilir mi kontrolü
    public boolean canAssignExam(Long examId) {
        int questionCount = questionExamListService.getNumberOfQuestions(examId);
        return questionCount > 0;
    }

    // Sınavın toplam puanı 100 mü kontrolü (ExamService üzerinden)
    public boolean assignControl(Long examId) {
        Integer totalScore = examService.calculateTotalScore(examId);
        return totalScore != null && totalScore == 100;
    }

    // Sınav-aday atamasını oluşturur ve veritabanına kaydeder
    @Override
    public ExamAssignResponseDTO create(ExamAssignRequestDTO dto) {

        Exam exam = examService.findExamById(dto.getExamId());

        User candidate = userService.findById(dto.getCandidateId())
                .orElseThrow(() -> new RuntimeException("Candidate not found"));

        ExamAssign assign = examAssignMapper.toEntity(dto);
        assign.setExam(exam);
        assign.setCandidate(candidate);

        ExamAssign saved = examAssignRepository.save(assign);
        return mapper.toDto(saved);
    }

    // Sınav-aday atamasını oluşturur, sınavın toplam puanı 100 ise atama yapar, değilse false döner
    @Override
    public boolean createExamAssignIfValid(ExamAssignRequestDTO dto) {
        Integer totalScore = examService.calculateTotalScore(dto.getExamId());
        if (totalScore != null && totalScore == 100) {
            create(dto);
            return true;
        } else {
            return false;
        }
    }

    // Belirli bir sınava ait tüm atamaları döndürür
    @Override
    public List<ExamAssignResponseDTO> getAssignmentsByExamId(Long examId) {
        return examAssignRepository.findByExamId(examId)
                .stream()
                .map(examAssignMapper::toDto)
                .toList();
    }

    // Adayın atamalarını sayfalı ve filtreli olarak döndürür
    @Override
    public Page<ExamAssignResponseDTO> getAssignmentsByCandidateId(Long candidateId, ExamAssignFilterDTO filter, PaginationRequestDTO paginationRequest) {
        if (filter == null) {
            filter = new ExamAssignFilterDTO();
        }
        filter.setCandidateId(candidateId);
        return findAll(filter, paginationRequest);
    }

    @Override
    public Page<ExamAssignResponseDTO> findAll(com.smartict.hr.base.dto.BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        Page<ExamAssignResponseDTO> pageResult = super.findAll(filterDTO, paginationRequest);
        pageResult.forEach(dto -> {
            ExamAssign ea = repository.findById(dto.getId()).orElse(null);
            if (ea != null && ea.getExam() != null) {
                dto.setDuration(ea.getExam().getDuration());
                dto.setNumberOfQuestions(questionExamListService.getNumberOfQuestions(ea.getExam().getId()));
                dto.setStartedAt(ea.getStartedAt());
            }
        });
        // Soru sayısına göre filtreleme
        if (filterDTO instanceof ExamAssignFilterDTO examAssignFilter && examAssignFilter.getNumberOfQuestions() != null) {
            int requiredCount = examAssignFilter.getNumberOfQuestions();
            List<ExamAssignResponseDTO> filtered = pageResult.getContent().stream()
                .filter(dto -> dto.getNumberOfQuestions() != null && dto.getNumberOfQuestions() == requiredCount)
                .toList();
            return new org.springframework.data.domain.PageImpl<>(filtered, pageResult.getPageable(), filtered.size());
        }
        return pageResult;
    }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof ExamAssignFilterDTO filter) {
            builder.addContains("exam.name", filter.getExamName());
            builder.addEquals("candidate.id", filter.getCandidateId());
            if (filter.getStatus() != null && !filter.getStatus().isEmpty()) {
                if (filter.getStatus().equalsIgnoreCase("Tamamlandı")) {
                    builder.addEquals("isCompleted", true);
                } else if (filter.getStatus().equalsIgnoreCase("Çözüldü")) {
                    builder.add(new com.smartict.hr.base.dto.FilterCriteria<>("startedAt", com.smartict.hr.base.enums.FilterOperation.IS_NOT_NULL, null));
                } else if (filter.getStatus().equalsIgnoreCase("Çözülmedi")) {
                    builder.add(new com.smartict.hr.base.dto.FilterCriteria<>("startedAt", com.smartict.hr.base.enums.FilterOperation.IS_NULL, null));
                }
            }
            if (filter.getType() != null && !filter.getType().isEmpty()) {
                try {
                    builder.addEquals("exam.type", com.smartict.hr.common.constant.enums.EnumExam.valueOf(filter.getType()));
                } catch (IllegalArgumentException e) {
                    // Enum hatası yutuluyor
                }
            }
            if (filter.getDuration() != null) {
                builder.addEquals("exam.duration", filter.getDuration());
            }
            if (filter.getDate() != null && !filter.getDate().isEmpty()) {
                try {
                    java.time.LocalDate filterDate = java.time.LocalDate.parse(filter.getDate());
                    java.time.LocalDateTime startOfDay = filterDate.atStartOfDay();
                    java.time.LocalDateTime endOfDay = filterDate.plusDays(1).atStartOfDay();
                    builder.add(new com.smartict.hr.base.dto.FilterCriteria<>("createdAt", com.smartict.hr.base.enums.FilterOperation.GREATER_THAN_OR_EQUAL, startOfDay));
                    builder.add(new com.smartict.hr.base.dto.FilterCriteria<>("createdAt", com.smartict.hr.base.enums.FilterOperation.LESS_THAN, endOfDay));
                } catch (Exception ignored) {}
            }
        }
    }

    // Bir atamaya cevap listesi ilişkilendirir ve kaydeder
    public ExamAssignResponseDTO assignAnswersToExam(Long examAssignId, List<Long> answerIds) {
        ExamAssign examAssign = examAssignRepository.findById(examAssignId)
                .orElseThrow(() -> new RuntimeException("ExamAssign not found"));

        List<Answer> answers = new ArrayList<>(answerService.findAllById(answerIds));

        examAssign.setAnswers(answers);
        ExamAssign entity = examAssignRepository.save(examAssign);

        return mapper.toDto(entity);
    }

    // Bir sınava atanmış tüm adayları döndürür
    public List<Candidate> candidatesByExamId(Long examId) {
        List<ExamAssign> examAssigns = examAssignRepository.findByExamId(examId);
        List<Candidate> candidates = new  ArrayList<>();
        for(ExamAssign examAssign : examAssigns){
            candidates.add(candidateServiceImpl.findById(examAssign.getCandidate().getId()));
        }
        return candidates;
    }

    // ID'ye göre ExamAssign kaydını getirir; yoksa hata fırlatır
    public ExamAssign findById(Long id) {
        return examAssignRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamAssign not found"));
    }

    //ExamAssign kaydını veritabanına kaydeder
    public void save(ExamAssign entity) {
        examAssignRepository.save(entity);
    }

    // Belirli bir adaya atanmış sınav sayısını döndürür
    @Override
    public long countByCandidateId(Long candidateId) {
        return examAssignRepository.countByCandidateId(candidateId);
    }

    @Override
    public void removeAssignment(Long candidateId, Long examId) {
        examAssignRepository.deleteByCandidateIdAndExamId(candidateId, examId);
    }

    public boolean deleteControl(Long applicationId) {

        Application application =
                applicationRepository.findByIdAndIsDeletedFalse(applicationId)
                        .orElse(null);

        if (application == null) {
            return false;
        }

        return application.getCandidates() == null
                || application.getCandidates().isEmpty();
    }
    @Override
    public boolean delete(Long id) {

        if (!deleteControl(id)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Bu ilana başvuru yapan adaylar bulunduğu için silinemez."
            );
        }

        return super.delete(id);
    }

    @Override
    public boolean checkExamTotalScore(Long examId) {
        Integer totalScore = examService.calculateTotalScore(examId);
        return totalScore != null && totalScore == 100;
    }

    // Candidate ID ve Exam ID'ye göre ExamAssign kaydını getirir
    @Override
    public ExamAssign findByCandidateIdAndExamId(Long candidateId, Long examId) {
        return examAssignRepository.findByCandidateIdAndExamId(candidateId, examId);
    }

    public void deleteAllByCandidateId(Long id){
        examAssignRepository.deleteAllByCandidateId(id);
    }
}
