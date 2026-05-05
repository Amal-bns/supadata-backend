package com.projet.supadata.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PublicUserCardDto {
    private Long id;
    private String role;
    private String nom;
    private String prenom;
    private String fullName;
    private String jobTitle;
    private String companyName;
    private String profilePicture;
}
