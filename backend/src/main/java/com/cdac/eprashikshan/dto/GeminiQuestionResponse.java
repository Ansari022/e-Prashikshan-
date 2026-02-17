package com.cdac.eprashikshan.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class GeminiQuestionResponse {

    // Google sends "question_text", we map it to "questionText"
    @JsonProperty("question_text")
    private String questionText;

    // Google sends "options" (Array of 4 strings)
    @JsonProperty("options")
    private List<String> options;

    // Google sends "correct_option"
    @JsonProperty("correct_option")
    private String correctOption;
}