package com.hust.ielts.dto.request;

import com.hust.ielts.enums.DifficultyLevel;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateProfileRequest {

    @NotBlank(message = "Full name must not be blank")
    @Size(max = 255)
    private String fullName;

    @Size(max = 500)
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "Avatar URL must be a valid URL")
    private String avatarUrl;

    @Size(max = 30)
    private String phone;

    @DecimalMin("0.0")
    @DecimalMax("9.0")
    private BigDecimal targetBand;

    private DifficultyLevel currentLevel;

    @Size(max = 255)
    private String qualification;

    @Size(max = 2000)
    private String bio;
}
