package com.smartict.hr.app.exam.service;

import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.mapper.CandidateMapper;
import com.smartict.hr.app.candidateAnswer.entity.CandidateAnswer;
import com.smartict.hr.app.candidateAnswer.service.CandidateAnswerServiceImpl;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.service.AnswerService;
import com.smartict.hr.app.exam.dto.ExamAddQuestionRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateResponseDTO;
import com.smartict.hr.app.exam.dto.ExamFilterDTO;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.exam.mapper.ExamMapper;
import com.smartict.hr.app.exam.repository.ExamRepository;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.app.examAssign.service.ExamAssignServiceImpl;
import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.app.question.service.QuestionExamListServiceImpl;
import com.smartict.hr.app.question.service.QuestionService;
import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseServiceImpl;
import com.smartict.hr.base.util.PredicateBuilder;
import com.smartict.hr.common.constant.enums.EnumExam;
import jakarta.transaction.Transactional;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.*;
import java.util.stream.Collectors;

@Service("exam")
@Transactional()
public class ExamServiceImpl extends BaseServiceImpl<Exam, ExamCreateRequestDTO, ExamCreateResponseDTO> implements ExamService {

    private final ExamRepository examRepository;
    private final QuestionExamListServiceImpl questionExamListServiceImpl;
    private final QuestionService questionService;
    private final AnswerService answerService;
    private final CandidateAnswerServiceImpl candidateAnswerService;
    private final ExamAssignServiceImpl examAssignService;
    private final CandidateMapper candidateMapper;

    public ExamServiceImpl(
            ExamRepository repository,
            ExamMapper mapper,
            QuestionExamListServiceImpl questionExamListServiceImpl,
            @Lazy QuestionService questionService,
            AnswerService answerService,
            CandidateAnswerServiceImpl candidateAnswerService, ExamAssignServiceImpl examAssignService, CandidateMapper candidateMapper) {
        super(repository, mapper);
        this.examRepository = repository;
        this.questionExamListServiceImpl = questionExamListServiceImpl;
        this.questionService = questionService;
        this.answerService = answerService;
        this.candidateAnswerService = candidateAnswerService;
        this.examAssignService = examAssignService;
        this.candidateMapper = candidateMapper;

    }
    public long getExamCount() {
        return examRepository.countByIsDeletedFalse();
    }

    @Override
    public void refreshAndPersistTotalScore(Long examId) {
        Integer totalScore = calculateTotalScore(examId);
        int updatedRows = examRepository.updateTotalScoreById(examId, totalScore);
        if (updatedRows == 0) {
            throw new EntityNotFoundException("Exam not found");
        }
    }

    @Override
    public void refreshAndPersistTotalScoresByQuestionId(Long questionId) {
        List<QuestionExamList> examLinks = questionExamListServiceImpl.findByQuestionId(questionId);
        for (QuestionExamList examLink : examLinks) {
            if (examLink.getExamId() != null) {
                refreshAndPersistTotalScore(examLink.getExamId());
            }
        }
    }


    // Yeni bir sınav oluşturur ve istekte gelen soru ID’leriyle oluşturulan sınavı ilişkilendirir
    @Override
    public ExamCreateResponseDTO create(ExamCreateRequestDTO dto) {
        // Aynı isimde sınav var mı kontrolü
        if (examRepository.existsByNameIgnoreCase(dto.getName())) {
            throw new IllegalArgumentException("Aynı isimde bir sınav zaten mevcut: " + dto.getName());
        }
        Exam exam = mapper.toEntity(dto);
        Exam savedExam = examRepository.save(exam);
        if (dto.getQuestions() != null && !dto.getQuestions().isEmpty()) {
            dto.getQuestions().forEach(questionId -> {
                QuestionExamRequestDTO linkDto = new QuestionExamRequestDTO();
                linkDto.setExamId(savedExam.getId());
                linkDto.setQuestionId(questionId);
                questionExamListServiceImpl.create(linkDto);
            });
            refreshAndPersistTotalScore(savedExam.getId());
        }
        ExamCreateResponseDTO responseDTO = mapper.toDto(savedExam);
        responseDTO.setTotalQuestions(questionExamListServiceImpl.getNumberOfQuestions(savedExam.getId()));
        responseDTO.setTotalScore(calculateTotalScore(savedExam.getId()));
        return responseDTO;
    }

    //Tüm sınavları getirir ve her sınav için toplam soru sayısını set eder
    @Override
    public List<ExamCreateResponseDTO> read() {
        List<ExamCreateResponseDTO> responseDTOS = mapper.toDto(repository.findAllByIsDeletedFalse());
        for (ExamCreateResponseDTO responseDTO : responseDTOS) {
            responseDTO.setTotalQuestions(questionExamListServiceImpl.getNumberOfQuestions(responseDTO.getId()));
            // totalScore hesapla: sınava bağlı tüm soruların puanlarının toplamı
            List<Long> questionIds = questionExamListServiceImpl.readAllQue(responseDTO.getId());
            int totalScore = 0;
            for (Long qId : questionIds) {
                Question question = questionService.findById(qId);
                if (question != null) {
                    totalScore += question.getQuestionPoint();
                }
            }
            responseDTO.setTotalScore(totalScore);
        }
        return responseDTOS;
    }

    // ID’ye göre sınavı getirir,yoksa EntityNotFound fırlatır
    public Exam findExamById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Exam not found"));
    }

    // Sınavı ve sınava bağlı soru/cevap bilgilerini getirir
    public ExamCreateResponseDTO readQuestionExamId(Long exam_id) {
        Exam exam = findExamById(exam_id);
        ExamCreateResponseDTO questionResponse = mapper.toDto(exam);

        // Sınava ait soruları çek
        List<Long> questions = questionExamListServiceImpl.readAllQue(exam_id);
        if (questions != null && !questions.isEmpty()) {
            List<QuestionResponseDTO> questionResponseDTOS = new ArrayList<>();
            List<Question> allQuestions = new ArrayList<>();
            for (Long qId : questions) {
                allQuestions.add(questionService.findById(qId));
            }
            for (Question question : allQuestions) {
                QuestionResponseDTO questionDTO = new QuestionResponseDTO();

                //ilgili question kısımlarını set eder
                questionDTO.setId(question.getId());
                questionDTO.setQuestionText(question.getQuestionText());
                questionDTO.setQuestionPoint(question.getQuestionPoint());
                questionDTO.setQuestionType(question.getQuestionType());
                questionDTO.setDifficulty(question.getDifficulty());
                questionDTO.setExamId(exam_id);
                questionDTO.setCreated_at(question.getCreated_at());
                questionDTO.setUpdated_at(question.getUpdated_at());
                questionDTO.setCreated_by(question.getCreated_by());
                questionDTO.setUpdated_by(question.getUpdated_by());
                questionDTO.setVersion(question.getVersion());

                //şıkları alır
                List<Answer> answers = answerService.findAllByQuestionId(question.getId());
                List<AnswerResponseDTO> answerDTOlist = answers.stream().map(answer -> {
                    AnswerResponseDTO answerDTO = new AnswerResponseDTO();
                    answerDTO.setQuestionId(question.getId());
                    answerDTO.setId(answer.getId());
                    answerDTO.setAnswerText(answer.getAnswerText());
                    answerDTO.setCreated_at(answer.getCreated_at());
                    answerDTO.setUpdated_at(answer.getUpdated_at());
                    answerDTO.setCreated_by(answer.getCreated_by());
                    answerDTO.setUpdated_by(answer.getUpdated_by());
                    answerDTO.setVersion(answer.getVersion());
                    answerDTO.setDeleted(answer.isDeleted());

                    return answerDTO;
                }).collect(Collectors.toList());
                questionDTO.setAnswers(answerDTOlist);

                //question group bilgisini set eder
                if (question.getQuestionGroup() != null) {
                    questionDTO.setQuestionGroupName(question.getQuestionGroup().getName());
                }

                // label bilgisini set eder
                if (question.getLabels() != null && !question.getLabels().isEmpty()) {
                    List<String> label_names = question.getLabels().stream()
                            .map(label -> label.getName())
                            .collect(Collectors.toList());
                    questionDTO.setLabelNames(label_names);

                }
                questionResponseDTOS.add(questionDTO);
            }
            questionResponse.setQuestions(questionResponseDTOS);
            questionResponse.setTotalQuestions(questions.size());

        } else {
            questionResponse.setQuestions(java.util.Collections.emptyList());
            questionResponse.setTotalQuestions(0);
        }

        questionResponse.setTotalScore(calculateTotalScore(exam_id));
        return questionResponse;
    }

    // Verilen sınava ait tüm soru-sınav bağlantılarını siler
    public QuestionExamResponseDTO questionExamDeleteByExamId(long id) {
        findExamById(id);
        questionExamListServiceImpl.deleteQuestionExamListByExamId(id);
        refreshAndPersistTotalScore(id);
        return new QuestionExamResponseDTO();
    }

    // Sınava verilen soru ID'lerini toplu olarak ekler
    public List<Long> addQuestions(Long examId, ExamAddQuestionRequestDTO request) {
        findExamById(examId);

        for (Long qId : request.getQuestionIds()) {
            QuestionExamRequestDTO linkDto = new QuestionExamRequestDTO();
            linkDto.setExamId(examId);
            linkDto.setQuestionId(qId);
            questionExamListServiceImpl.create(linkDto);
        }

        refreshAndPersistTotalScore(examId);

        return request.getQuestionIds();
    }

    // Adayın verdiği ilgili sınavdaki doğru cevaplara göre sınav sonucunu hesaplar
    public int CandidateExam(Long candidateId, Long examId) {
        List<Question> examQuestions = questionService.findQuestionsByExamId(examId);
        List<CandidateAnswer> candidateAnswers = candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId);

        if (candidateAnswers.isEmpty()) {
            throw new RuntimeException("No answers found for candidate " + candidateId + " in exam " + examId);
        }

        // Adayın seçtiği tüm answerId'leri alır
        Set<Long> selectedAnswerIds = candidateAnswers.stream()
                .filter(candidateanswer -> Boolean.TRUE.equals(candidateanswer.getIsSelected()) && candidateanswer.getAnswer() != null)
                .map(candidateanswer -> candidateanswer.getAnswer().getId())
                .collect(Collectors.toSet());

        int score = 0;

        for (Question question : examQuestions) {
            Long correctId = answerService.findAllByQuestionId(question.getId()).stream()
                    .filter(Answer::getIsCorrect)
                    .map(Answer::getId)
                    .findFirst()
                    .orElse(null);

            if (correctId != null && selectedAnswerIds.contains(correctId)) {
                score += question.getQuestionPoint();
            }
        }
        return score;
    }

    // Belirtilen sınava atanmış adayları döndürür
    public List<CandidateResponseDTO> findCandidatesAssignedToExam(Long examId) {
        List<Candidate> candidates = examAssignService.candidatesByExamId(examId);
        List<CandidateResponseDTO> candidateResponseDTOS = new ArrayList<>();
        for (Candidate candidate : candidates) {
            candidateResponseDTOS.add(candidateMapper.toDto(candidate));
        }
        return candidateResponseDTOS;
    }

    // Adayın sınavını tamamlar,puan bilgisini de set ederek atamaya kaydeder
    public boolean submit(long candidateId, long examId) {
        PaginationRequestDTO paginationRequest = new PaginationRequestDTO();
        paginationRequest.setSize(100); // Yeterli büyüklükte bir sayfa alalım
        Optional<Long> examAssignId = examAssignService
                .getAssignmentsByCandidateId(candidateId, null, paginationRequest)
                .getContent() // Page -> List
                .stream()
                .filter(dto -> dto.getExamId().equals(examId))
                .map(ExamAssignResponseDTO::getId)
                .findFirst();


        if (examAssignId.isEmpty()) return false;

        ExamAssign ea = examAssignService.findById(examAssignId.get());
        if (ea == null) return false;

        ea.setScore(CandidateExam(candidateId, examId));

        ea.setIsCompleted(true);
        examAssignService.save(ea);

        return true;
    }

    // Admin, Personel veya Teknik Sorumlu tarafından sınavın sorularının doğru cevaplarını ve adayın verdiği cevaplarını döndürür
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_PERSONEL', 'ROLE_TEKNIKSORUMLU')")
    public Map<String, Object> readQuestionWithRealAndSelectedAnswers(Long examId, Long candidateId) {
        ExamCreateResponseDTO exam = readQuestionExamId(examId);
        List<CandidateAnswer> candidateAnswers = candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId);

        // Her soru için seçilen cevabı Map olarak oluştur (questionId -> answerId)
        Map<Long, Long> questionToAnswerMap = new HashMap<>();
        for (CandidateAnswer candidateAnswer : candidateAnswers) {
            if (Boolean.TRUE.equals(candidateAnswer.getIsSelected()) && 
                candidateAnswer.getAnswer() != null && 
                candidateAnswer.getQuestion() != null) {
                questionToAnswerMap.put(
                    candidateAnswer.getQuestion().getId(), 
                    candidateAnswer.getAnswer().getId()
                );
            }
        }

        // Her soru için seçilen cevap ID'sini array olarak oluştur (soru sırasına göre)
        List<Long> selectedAnswersByOrder = new ArrayList<>();
        for (QuestionResponseDTO question : exam.getQuestions()) {
            List<AnswerResponseDTO> correctAnswers = answerService.getAnswersOfQuestion(question.getId());
            question.setAnswers(correctAnswers);
            
            // Bu sorunun seçilen cevabını ekle (yoksa null)
            selectedAnswersByOrder.add(questionToAnswerMap.get(question.getId()));
        }

        Map<String, Object> responses = new LinkedHashMap<>();
        responses.put("examId", examId);
        responses.put("candidateId", candidateId);
        responses.put("questions", exam.getQuestions());
        responses.put("selectedAnswers", selectedAnswersByOrder);

        return responses;


    }

    // Tek bir soru/sınav bağlantısını siler
    public ResponseEntity<String> deleteQuestionLink(QuestionExamRequestDTO dto) {
        questionExamListServiceImpl.delete(questionExamListServiceImpl.findByExamIdAndQuestionId(dto.getExamId(), dto.getQuestionId()).getId());
        refreshAndPersistTotalScore(dto.getExamId());
        return ResponseEntity.ok("Soru-Sınav bağlantısı silindi");
    }

    //Base'deki update fonksiyonunun override edilerek responda question bilgilerinin detaylıca yer almasının sağlanması
    @Override
    public ExamCreateResponseDTO update(ExamCreateRequestDTO dto) {
        ExamCreateResponseDTO response = super.update(dto);
        List<Long> examQuestionIds = questionExamListServiceImpl.readAllQue(response.getId());

        List<QuestionResponseDTO> questionDTOs = examQuestionIds.stream()
                .map(questionId -> {
                    Question question = questionService.findById(questionId);

                    QuestionResponseDTO questionDto = new QuestionResponseDTO();

                    //ilgili question alanlarının set edilmesi
                    questionDto.setId(questionId);
                    questionDto.setCreated_at(question.getCreated_at());
                    questionDto.setUpdated_at(question.getUpdated_at());
                    questionDto.setCreated_by(question.getCreated_by());
                    questionDto.setUpdated_by(question.getUpdated_by());
                    questionDto.setVersion(question.getVersion());
                    questionDto.setExamId(response.getId());
                    questionDto.setQuestionPoint(question.getQuestionPoint());
                    questionDto.setQuestionText(question.getQuestionText());
                    questionDto.setQuestionType(question.getQuestionType());
                    questionDto.setDifficulty(question.getDifficulty());
                    questionDto.setDeleted(question.isDeleted());

                    //Answers
                    List<AnswerResponseDTO> answers = answerService.getAnswersOfQuestion(questionId);
                    questionDto.setAnswers(answers);

                    //QuestionGroup
                    if (question.getQuestionGroup() != null) {
                        questionDto.setQuestionGroupName(question.getQuestionGroup().getName());
                    }

                    //Labels
                    if (question.getLabels() != null && !question.getLabels().isEmpty()) {
                        List<String> label_names = question.getLabels().stream()
                                .map(label -> label.getName())
                                .collect(Collectors.toList());
                        questionDto.setLabelNames(label_names);

                    }
                    return questionDto;
                })
                .collect(Collectors.toList());


        response.setQuestions(questionDTOs);
        response.setTotalQuestions(examQuestionIds.size());
        response.setTotalScore(calculateTotalScore(response.getId()));


        return response;
    }

    @Override
    public boolean canExamBeDeleted(Long examId) {
        findExamById(examId);

        List<ExamAssignResponseDTO> assignments = examAssignService.getAssignmentsByExamId(examId);

        if (assignments.isEmpty()) {
            return true;
        }
        // atanmış ama çözülmemişse silinebilir
        boolean isCompleted = assignments.stream()
                .anyMatch(assignment -> Boolean.TRUE.equals(assignment.getIsCompleted()));

        return !isCompleted;
    }

    @Override
    public boolean delete(Long examId) {
        List<ExamAssignResponseDTO> examAssignments = examAssignService.getAssignmentsByExamId(examId);
        if (!examAssignments.isEmpty()) {
            boolean isCompleted = examAssignments.stream()
                    .anyMatch(assignment -> Boolean.TRUE.equals(assignment.getIsCompleted()));

            // eğer atanmış ve sınav çözülmüşse sınav silinemez
            if (isCompleted) {
                throw new RuntimeException("This exam has been completed by a candidate and cannot be deleted!");
            }
            //sınav atamalarının silinmesi
            examAssignments.forEach(assignment -> examAssignService.delete(assignment.getId()));
        }

        // soru-sınav bağlantılarının silinmesi
        questionExamDeleteByExamId(examId);

        return super.delete(examId);
    }

    @Override
    protected void applyCustomFilters(BaseFilterDTO baseFilter, PredicateBuilder builder) {
        if (baseFilter instanceof ExamFilterDTO filter) {
            builder.addContains("name", filter.getName());
            if (filter.getType() != null && !filter.getType().isEmpty()) {
                try {
                    builder.addEquals("type", EnumExam.valueOf(filter.getType()));
                } catch (IllegalArgumentException e) {
                }
            }
            if (filter.getDuration() != null) {
                builder.addEquals("duration", filter.getDuration());
            }
        }
    }

    // Sınavın toplam puanını hesaplar
    @Override
    public Integer calculateTotalScore(Long examId) {
        // Sınava bağlı tüm soruların puanlarının toplamını hesapla
        List<Long> questionIds = questionExamListServiceImpl.readAllQue(examId);
        int totalScore = 0;
        for (Long qId : questionIds) {
            Question question = questionService.findById(qId);
            if (question != null) {
                totalScore += question.getQuestionPoint();
            }
        }
        return totalScore;
    }

    @Override
    public Page<ExamCreateResponseDTO> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        Page<ExamCreateResponseDTO> pageResult = super.findAll(filterDTO, paginationRequest);
        // Önce her dto'nun totalQuestions alanını set et
        pageResult.getContent().forEach(dto -> {
            if (dto.getId() != null) {
                dto.setTotalQuestions(questionExamListServiceImpl.getNumberOfQuestions(dto.getId()));
                dto.setTotalScore(calculateTotalScore(dto.getId()));
            }
        });
        // Soru sayısına göre filtreleme
        if (filterDTO instanceof ExamFilterDTO examFilter && examFilter.getQuestionCount() != null) {
            List<ExamCreateResponseDTO> filtered = pageResult.getContent().stream()
                .filter(dto -> dto.getTotalQuestions() != null && dto.getTotalQuestions().equals(examFilter.getQuestionCount()))
                .toList();
            return new PageImpl<>(filtered, pageResult.getPageable(), filtered.size());
        }
        return pageResult;
    }

    // Adayın sınav durumunu getirir veya başlatır (internet kesintisine dayanıklı)
    @Override
    public Map<String, Object> getExamState(Long candidateId, Long examId) {
        Map<String, Object> state = new LinkedHashMap<>();
        
        // Sınav atamasını doğrudan repository'den bul (detached entity problemini önlemek için)
        ExamAssign examAssign = examAssignService.findByCandidateIdAndExamId(candidateId, examId);
        
        if (examAssign == null) {
            throw new EntityNotFoundException("Exam assignment not found for candidate " + candidateId + " and exam " + examId);
        }
        
        // Eğer sınav başlamamışsa, başlangıç zamanını kaydet
        if (examAssign.getStartedAt() == null) {
            examAssign.setStartedAt(java.time.LocalDateTime.now());
            examAssignService.save(examAssign);
        }
        
        // Başlangıç zamanını döndür
        state.put("startedAt", examAssign.getStartedAt().toString());
        state.put("examId", examId);
        state.put("candidateId", candidateId);
        state.put("duration", examAssign.getExam().getDuration());
        
        // Kaydedilmiş cevapları getir
        List<CandidateAnswer> savedAnswers = candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId);
        Map<Long, Long> answersMap = new HashMap<>();
        for (CandidateAnswer ca : savedAnswers) {
            if (Boolean.TRUE.equals(ca.getIsSelected()) && ca.getAnswer() != null && ca.getQuestion() != null) {
                answersMap.put(ca.getQuestion().getId(), ca.getAnswer().getId());
            }
        }
        state.put("savedAnswers", answersMap);
        
        return state;
    }

}
