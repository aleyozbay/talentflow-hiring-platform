package com.smartict.hr.app.question.service;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.service.AnswerService;
import com.smartict.hr.app.exam.service.ExamService;
import com.smartict.hr.app.question.converter.QuestionConverter;
import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.*;
import com.smartict.hr.app.question.mapper.QuestionMapper;
import com.smartict.hr.app.question.repository.LabelRepository;
import com.smartict.hr.app.question.repository.QuestionLabelRepository;
import com.smartict.hr.app.question.repository.QuestionRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;


@Transactional
@Service("question")
public class QuestionServiceImpl extends BaseServiceImpl<Question, QuestionRequestDTO, QuestionResponseDTO> implements QuestionService {

    private final AnswerService answerService;
    private final QuestionMapper mapper;
    private final QuestionRepository repository;
    private final QuestionConverter questionConverter;
    private final LabelRepository labelRepository;
    private final QuestionLabelRepository questionLabelRepository;
    private final QuestionGroupServiceImpl questionGroupService;
    private final LabelServiceImpl labelService;
    private final QuestionExamListServiceImpl questionExamListService;
    private final ExamService examService;


    public QuestionServiceImpl(
            QuestionMapper mapper,
            QuestionRepository repository,
            AnswerService answerService,
            QuestionConverter questionConverter,
            LabelRepository labelRepository,
            QuestionLabelRepository questionLabelRepository,
            QuestionGroupServiceImpl questionGroupService, LabelServiceImpl labelService,
            QuestionExamListServiceImpl questionExamListService, @Lazy ExamService examService) {
        super(repository, mapper);
        this.answerService = answerService;
        this.mapper = mapper;
        this.repository = repository;
        this.questionConverter = questionConverter;
        this.labelRepository = labelRepository;
        this.questionLabelRepository = questionLabelRepository;
        this.questionGroupService = questionGroupService;
        this.labelService = labelService;
        this.questionExamListService = questionExamListService;
        this.examService = examService;
    }
    public long getQuestionCount() {
        return repository.countByIsDeletedFalse();
    }


    @Override
    public List<QuestionResponseDTO> read() {
        return readAllQuestions();
    }


    // Yeni bir soru oluşturur ve grup-etiket-cevap ilişkilerini kurarak kaydeder
    @Transactional
    public QuestionResponseDTO createQue(QuestionRequestDTO requestDTO) {

        Question entity = mapper.toEntity(requestDTO);

        // QuestionGroup
        QuestionGroup group = questionGroupService.findById(requestDTO.getQuestionGroupId());
        entity.setQuestionGroup(group);

        Question saved = repository.save(entity);

        // Labels
        if (requestDTO.getLabelIds() != null) {
            for (Long labelId : requestDTO.getLabelIds()) {
                Label label = labelRepository.findById(labelId)
                        .orElseThrow(() -> new EntityNotFoundException("Label not found"));
                QuestionLabel questionLabel = new QuestionLabel();
                questionLabel.setQuestion(saved);
                questionLabel.setLabel(label);
                questionLabelRepository.save(questionLabel);
            }
        }

        // Answers
        if (requestDTO.getAnswers() != null) {
            for (AnswerRequestDTO answerDto : requestDTO.getAnswers()) {
                Answer answer = new Answer();
                answer.setAnswerText(answerDto.getAnswerText());
                answer.setIsCorrect(Boolean.TRUE.equals(answerDto.getIsCorrect()));
                answer.setQuestion(saved);
                answerService.saveAnswer(answer);
            }
        }

        return mapper.toDto(saved);
    }

    // DTO’dan ilişkileri ayarlayıp soru ve cevaplarını tek seferde oluşturur
    public QuestionResponseDTO createQuestionWithAnswers(QuestionRequestDTO dto) {
        Question question = mapper.toEntity(dto);

        questionConverter.setRelations(question, dto);

        if (question.getAnswers() != null) {
            question.getAnswers().forEach(answer -> answer.setQuestion(question));
        }

        Question saved = repository.save(question);
        return mapper.toDto(saved);
    }

    // Birden çok soru ve cevaplarını toplu olarak oluşturur
    @Override
    public List<QuestionResponseDTO> createQuestionWithAnswers(List<QuestionRequestDTO> dtos) {
        List<QuestionResponseDTO> createQuestions = new ArrayList<>();
        for (QuestionRequestDTO dto : dtos) {
            createQuestions.add(createQuestionWithAnswers(dto));
        }
        return createQuestions;

    }

    // DTO’daki cevapları soruya bağlayıp entity döndürür
    public Question assignQuestionAnswers(QuestionRequestDTO dto) {
        Question question = mapper.toEntity(dto);

        if (question.getAnswers() != null) {
            question.getAnswers().forEach(answer -> answer.setQuestion(question));
        }
        return question;
    }

    // Verilen questionId’ye ait cevapları DTO listesi olarak döndürür
    public List<AnswerResponseDTO> getAnswersOfQuestion(Long id) {
        return answerService.getAnswersOfQuestion(id);
    }

    // Verilen ID’ye göre soru getirir, yoksa EntityNotFoundException fırlatır
    public Question findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Question not found"));
    }

    // ResponseDTO’dan Question entity oluşturur
    public Question toEntityFromResponse(QuestionResponseDTO dto) {
        return mapper.toEntityFromResponse(dto);
    }

    // Soruyu soft delete yapar (isDeleted = true) ve kaydeder
    public boolean softDelete(Long id) {
        Question question = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Question not found"));
        question.setDeleted(true);
        repository.save(question);
        return true;
    }

    // Tüm soruları etiket-grup-cevap bilgileriyle listeler
    public List<QuestionResponseDTO> readAllQuestions() {
        List<Question> questions = repository.findAllByIsDeletedFalse();
        List<QuestionResponseDTO> responseList = new ArrayList<>();

        for (Question question : questions) {
            QuestionResponseDTO responseDTO = new QuestionResponseDTO();
            responseDTO.setId(question.getId());
            responseDTO.setQuestionType(question.getQuestionType());
            responseDTO.setQuestionText(question.getQuestionText());
            responseDTO.setDifficulty(question.getDifficulty());
            responseDTO.setQuestionPoint(question.getQuestionPoint());

            // Label'ları manuel dönüştür
            List<String> labelNames = new ArrayList<>();

            for (QuestionLabel ql : questionLabelRepository.findByQuestionId(question.getId())) {
                labelNames.add(ql.getLabel().getName());
            }
            responseDTO.setLabelNames(labelNames);

            // Soru grubunun adı
            if (question.getQuestionGroup() != null) {
                responseDTO.setQuestionGroupName(question.getQuestionGroup().getName());
            }

            // Answer'ları manuel dönüştür
            List<AnswerResponseDTO> answerDTOs = new ArrayList<>();
            if (question.getAnswers() != null) {
                for (Answer answer : question.getAnswers()) {
                    AnswerResponseDTO answerDTO = new AnswerResponseDTO();
                    answerDTO.setId(answer.getId());
                    answerDTO.setAnswerText(answer.getAnswerText());
                    answerDTO.setIsCorrect(answer.getIsCorrect());
                    answerDTOs.add(answerDTO);
                }
            }
            responseDTO.setAnswers(answerDTOs);

            responseList.add(responseDTO);

            System.out.println(question.getQuestionText());
            System.out.println(question.getLabels());
            System.out.println(question.getQuestionPoint());
        }

        return responseList;
    }

    // ID’ye göre soru detaylarını DTO olarak döndürür
    @Override
    @Transactional(Transactional.TxType.SUPPORTS)
    public QuestionResponseDTO readQuestionById(Long id) {
        Question question = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Soru bulunamadı: " + id));

        QuestionResponseDTO responseDTO = new QuestionResponseDTO();

        responseDTO.setId(question.getId());
        responseDTO.setQuestionText(question.getQuestionText());
        responseDTO.setQuestionPoint(question.getQuestionPoint());
        responseDTO.setQuestionType(question.getQuestionType());
        responseDTO.setDifficulty(question.getDifficulty());

        // Soru Grubu adı
        if (question.getQuestionGroup() != null) {
            responseDTO.setQuestionGroupName(question.getQuestionGroup().getName());
        }

        // Etiket isimleri
        List<String> labelNames = new ArrayList<>();
        if (question.getLabels() != null) {
            for (Label label : question.getLabels()) {
                labelNames.add(label.getName());
            }
        }
        responseDTO.setLabelNames(labelNames);

        // Cevaplar DÜZELTİLECEK
        if (question.getAnswers() != null) {
            List<AnswerResponseDTO> answerDTOs = question.getAnswers().stream().map(answer -> {
                AnswerResponseDTO dto = new AnswerResponseDTO();
                dto.setId(answer.getId());
                dto.setAnswerText(answer.getAnswerText());
                dto.setIsCorrect(answer.getIsCorrect());
                return dto;
            }).toList();
            responseDTO.setAnswers(answerDTOs);
        }

        return responseDTO;
    }

    // Önce soruya ait etiket ilişkilerini ve cevapları siler ardından da soruyu siler
    public Boolean deleteQuestion(Long id) {
        List<QuestionLabel> labelNames = questionLabelRepository.findAll();
        for (QuestionLabel label : labelNames) {
            if (label.getQuestion().getId().equals(id)) {
                questionLabelRepository.delete(label);
            }
        }

        List<Answer> answers = answerService.findAllAnswer();
        for (Answer answer : answers) {
            if (answer.getQuestion().getId().equals(id)) {
                answerService.deleteAnswer(answer);
            }
        }
        repository.deleteById(id);
        return true;
    }

    // Soft-delete olmayan soruyu ID’ye göre döndürür - optional
    public Optional<Question> findByIdAndIsDeletedFalse(Long id) {
        return repository.findByIdAndIsDeletedFalse(id);
    }

    // Belirtilen sınava bağlı soruları döndürür
    @Override
    public List<Question> findQuestionsByExamId(Long examId) {
        return repository.findByExamId(examId);
    }

    @Override
    @Transactional
    public QuestionResponseDTO update(QuestionRequestDTO requestDTO) {
        if (requestDTO.getId() == null) {
            throw new IllegalArgumentException("Question id is required for update");
        }

        // 1) Mevcut soruyu yükle
        Question entity = repository.findById(requestDTO.getId())
                .orElseThrow(() -> new EntityNotFoundException("Question not found: " + requestDTO.getId()));

        // 2) Basit alanları güncelle
        mapper.updateEntityFromDto(requestDTO, entity);

        // 3) Grup güncelle (varsa)
        if (requestDTO.getQuestionGroupId() != null) {
            QuestionGroup group = questionGroupService.findById(requestDTO.getQuestionGroupId());
            entity.setQuestionGroup(group);
        }
        List<Label> labels = new ArrayList<>();
        for (Long labelId : requestDTO.getLabelIds()) {
            labels.add(labelService.findById(labelId));
        }
        entity.setLabels(labels);

        Question saved = repository.save(entity);
        QuestionResponseDTO responseDTO = mapper.toDto(saved);

        responseDTO.setLabelNames(new ArrayList<>());
        for (Long labelId : requestDTO.getLabelIds()) {
            responseDTO.getLabelNames().add(labelService.findById(labelId).getName());
        }

        if (requestDTO.getAnswers() != null) {

            // Eski cevapları temizle
            entity.getAnswers().clear();

            // Yeni cevapları ekle
            for (AnswerRequestDTO aDto : requestDTO.getAnswers()) {
                Answer answer = new Answer();
                answer.setAnswerText(aDto.getAnswerText());
                answer.setIsCorrect(Boolean.TRUE.equals(aDto.getIsCorrect()));
                answer.setQuestion(entity);

                entity.getAnswers().add(answer);
            }
        }

        examService.refreshAndPersistTotalScoresByQuestionId(saved.getId());
        return responseDTO;
    }

    // Sorunun herhangi bir sınava atanma durumunu kontrol eder
    @Override
    public boolean canQuestionBeDeleted(Long questionId) {
        findById(questionId);
        List<QuestionExamList> questionsExam = questionExamListService.findByQuestionId(questionId);
        return questionsExam.isEmpty(); // boşsa silinebilir yani true
    }

    // Eğer silinmek istenen soru bir sınava atanmışsa soru silinemez,diğer durumda silinebilir
    @Override
    public boolean delete(Long id) {
        if (!canQuestionBeDeleted(id)) {
            throw new RuntimeException("This question cannot be deleted because it is assigned to an exam!");
        }
        return super.delete(id);
    }
    @Override
    public List<Question> findByQuestionGroupId(Long groupId) {
        return repository.findByQuestionGroupId(groupId);
    }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof com.smartict.hr.app.question.dto.QuestionFilterDTO filter) {
            // questionGroup filtresi findAll'da işlenecek (ManyToOne join gerekebilir)
            builder.addContains("questionType", filter.getQuestionType());
            builder.addContains("questionText", filter.getQuestionText());
            builder.addEquals("difficulty", filter.getDifficulty());
            // questionPoint primitive int, null kontrolü gerekmez
            if (filter.getQuestionPoint() != null) {
                builder.addEquals("questionPoint", filter.getQuestionPoint());
            }
            // Label ve questionGroup ManyToMany/ManyToOne olduğu için findAll'da override edilecek
        }
    }

    @Override
    public org.springframework.data.domain.Page<QuestionResponseDTO> findAll(
            com.smartict.hr.base.dto.BaseFilterDTO filterDTO,
            com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest) {

        // Label veya questionGroup filtresi varsa özel işleme
        if (filterDTO instanceof com.smartict.hr.app.question.dto.QuestionFilterDTO filter &&
                (filter.getLabel() != null || filter.getQuestionGroup() != null)) {

            List<Question> baseQuestions;

            // Label filtresi varsa label'a göre filtrele
            if (filter.getLabel() != null) {
                baseQuestions = repository.findByLabelId(filter.getLabel());
            } else {
                // Label filtresi yoksa tüm soruları al
                baseQuestions = repository.findAllByIsDeletedFalse();
            }

            // Base filtreleri uygula
            List<Question> filteredQuestions = new ArrayList<>();
            for (Question question : baseQuestions) {
                boolean matches = true;

                // questionGroup filtresi
                if (filter.getQuestionGroup() != null) {
                    matches = question.getQuestionGroup() != null &&
                            question.getQuestionGroup().getId().equals(filter.getQuestionGroup());
                }
                // questionType filtresi
                if (matches && filter.getQuestionType() != null && !filter.getQuestionType().trim().isEmpty()) {
                    matches = question.getQuestionType() != null &&
                            question.getQuestionType().contains(filter.getQuestionType());
                }
                // questionText filtresi
                if (matches && filter.getQuestionText() != null && !filter.getQuestionText().trim().isEmpty()) {
                    matches = question.getQuestionText() != null &&
                            question.getQuestionText().toLowerCase().contains(filter.getQuestionText().toLowerCase());
                }
                // difficulty filtresi
                if (matches && filter.getDifficulty() != null && !filter.getDifficulty().trim().isEmpty()) {
                    matches = question.getDifficulty() != null &&
                            question.getDifficulty().toString().equals(filter.getDifficulty());
                }
                // questionPoint filtresi (primitive int, null olamaz)
                if (matches && filter.getQuestionPoint() != null) {
                    matches = question.getQuestionPoint() == filter.getQuestionPoint();
                }

                if (matches) {
                    filteredQuestions.add(question);
                }
            }

            // Pagination uygula
            int start = (int) paginationRequest.toPageable().getOffset();
            int end = Math.min(start + paginationRequest.toPageable().getPageSize(), filteredQuestions.size());
            List<Question> paginatedQuestions = start < filteredQuestions.size() ?
                    filteredQuestions.subList(start, end) : new ArrayList<>();

            // Filtrelenmiş sonuçları Page'e çevir
            return new org.springframework.data.domain.PageImpl<>(
                    mapper.toDto(paginatedQuestions),
                    paginationRequest.toPageable(),
                    filteredQuestions.size()
            );
        }

        // Label ve questionGroup filtresi yoksa normal filtreleme
        return super.findAll(filterDTO, paginationRequest);
    }
}
