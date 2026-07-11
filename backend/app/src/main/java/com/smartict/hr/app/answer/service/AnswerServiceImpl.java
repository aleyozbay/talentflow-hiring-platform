package com.smartict.hr.app.answer.service;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.mapper.AnswerMapper;
import com.smartict.hr.app.answer.repository.AnswerRepository;
import com.smartict.hr.app.question.service.QuestionService;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service("answer")
public class AnswerServiceImpl extends BaseServiceImpl<Answer, AnswerRequestDTO, AnswerResponseDTO> implements AnswerService {
    private final QuestionService questionService;
    private final AnswerMapper answerMapper;
    private final AnswerRepository answerRepository;

    // AnswerServiceImpl constructor'ı repository, mapper ve questionService bağımlılıklarını alır
    public AnswerServiceImpl(AnswerRepository repository, AnswerMapper mapper, @Lazy QuestionService questionService) {
        super(repository, mapper);
        this.answerMapper = mapper;
        this.answerRepository = repository;
        this.questionService = questionService;
    }

    // Yeni bir answer oluşturur ve ilgili soruya ekler
    @Override
    public AnswerResponseDTO create(AnswerRequestDTO dto) {

        Question question = questionService.findById(dto.getQuestionId());

        Answer answer = answerMapper.toEntity(dto);
        question.addAnswer(answer);
        answerRepository.save(answer);

        return mapper.toDto(answer);
    }

    // Verilen ID'ye ait cevabı önce sorunun cevap listesinden çıkarır, ardından veritabanından siler
    @Override
    public boolean delete(Long id) {
        Optional<Answer> optionalEntity = repository.findByIdAndIsDeletedFalse(id);
        if (optionalEntity.isPresent()) {
            Answer entity = optionalEntity.get();
            Question question = questionService.findById(entity.getQuestion().getId());
            question.removeAnswer(entity);
            repository.delete(entity);
            return true;
        }
        else {
            return false;
        }
    }

    // Verilen questionId'ye ait tüm Answer'ları DTO formatında döner
    public List<AnswerResponseDTO> getAnswersOfQuestion(Long id){
        Question question = questionService.findById(id);
        List<Answer> answers = question.getAnswers();
        return answerMapper.toDto(answers);
    }

    // Verilen ID listesine karşılık gelen tüm Answer entity'lerini döner
    public List<Answer> findAllById(List<Long> answerIds){
        return answerRepository.findAllById(answerIds);
    }

    // Verilen ID'ye göre tek bir Answer getirir, bulunamadığı durumda bulunamadı hatası fırlatır
    public Answer findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Answer not found!"));
    }

    // Tüm Answer entity'lerini döner
    @Override
    public List<Answer> findAllAnswer() {
        return repository.findAll();
    }

    // Verilen Answer entity'sini siler
    @Override
    public void deleteAnswer(Answer answer) {
        repository.delete(answer);
    }

    // Verilen Answer entity'sini veritabanına kaydeder
    @Override
    public void saveAnswer(Answer answer) {
        answerRepository.save(answer);
    }

    // Belirli bir questionId'ye ait tüm Answer entity'lerini döner
    @Override
    public List<Answer> findAllByQuestionId(Long questionId) {
        return answerRepository.findAllByQuestionId(questionId) ;
    }

    public AnswerResponseDTO toDto(Answer answer){
        return mapper.toDto(answer);
    }
}
