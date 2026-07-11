package com.smartict.hr.app.answer.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AnswerResponseDTO extends ResponseDTO {
    Long questionId;
    String answerText;
    Boolean isCorrect;
}
