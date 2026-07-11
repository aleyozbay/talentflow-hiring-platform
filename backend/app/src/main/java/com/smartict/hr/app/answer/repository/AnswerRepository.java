package com.smartict.hr.app.answer.repository;

import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnswerRepository extends BaseRepository<Answer> {

    //soruya göre şıkları getir
    List<Answer> findAllByQuestionId(Long questionId);


}



