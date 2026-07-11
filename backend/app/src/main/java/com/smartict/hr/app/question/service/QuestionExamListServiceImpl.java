package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.app.question.mapper.QuestionExamListMapper;
import com.smartict.hr.app.question.repository.QuestionExamListRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service("questionExam")
public class QuestionExamListServiceImpl extends BaseServiceImpl<QuestionExamList, QuestionExamRequestDTO, QuestionExamResponseDTO> implements QuestionExamListService {

    private final QuestionExamListRepository questionExamListRepository;

    public QuestionExamListServiceImpl(QuestionExamListRepository repository, QuestionExamListMapper mapper) {
        super(repository, mapper);
        this.questionExamListRepository = repository;

    }

    // Verilen sınava ait tüm soru–sınav bağlantılarını siler
    public void deleteQuestionExamListByExamId(long id){
        questionExamListRepository.deleteByExamId(id);
    }


    // Verilen sınava ait tüm questionId’leri döndürür
    public List<Long> readAllQue(Long examId) {
        return questionExamListRepository.findByExamIdAndIsDeletedFalse(examId)
                .stream()
                .map(QuestionExamList::getQuestionId)
                .toList();
    }

    // Verilen sınavdaki toplam soru sayısını döndürür
    public Integer getNumberOfQuestions(Long examId) {
        List<Long> response = readAllQue(examId);
        return response.size();
    }

    // Verilen examId ve questionId ile tek bir ilişki kaydını döndürür
    public QuestionExamList findByExamIdAndQuestionId(Long examId, Long questionId){
        return questionExamListRepository.findByExamIdAndQuestionIdAndIsDeletedFalse(examId, questionId);
    }

    @Override
    public boolean delete(Long id) {
        boolean deleted = super.delete(id);
        // Aynı transaction içinde hemen ardından yapılan sorguların güncel sonucu görmesi için
        // DB'ye flush ediyoruz (özellikle totalScore yeniden hesaplanırken).
        questionExamListRepository.flush();
        return deleted;
    }

    // Verilen Id' ye göre question exam list tablosundan ilgili soru id sini döndürür
    @Override
    public List<QuestionExamList> findByQuestionId(Long questionId) {
        return questionExamListRepository.findByQuestionId(questionId);
    }
}