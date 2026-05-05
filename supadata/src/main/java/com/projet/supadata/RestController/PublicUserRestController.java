package com.projet.supadata.RestController;

import com.projet.supadata.Entity.Employer;
import com.projet.supadata.Entity.Particulier;
import com.projet.supadata.Entity.ResponsableEntreprise;
import com.projet.supadata.Repository.EmployerRepository;
import com.projet.supadata.Repository.ParticulierRepository;
import com.projet.supadata.Repository.ResponsableEntrepriseRepository;
import com.projet.supadata.dto.PublicUserCardDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping(value ="/users")
@CrossOrigin("*")
public class PublicUserRestController {

    @Autowired
    private EmployerRepository employerRepository;
    @Autowired
    private ParticulierRepository particulierRepository;
    @Autowired
    private ResponsableEntrepriseRepository responsableEntrepriseRepository;

    @GetMapping("/public")
    public List<PublicUserCardDto> getAllPublicUsers(
            @RequestParam(value = "role", required = false) String role
    ) {
        return loadPublicUsers(role);
    }

    @GetMapping("/search")
    public List<PublicUserCardDto> searchPublicUsers(
            @RequestParam(value = "keyword", defaultValue = "") String keyword,
            @RequestParam(value = "role", required = false) String role
    ) {
        String trimmedKeyword = keyword == null ? "" : keyword.trim();
        if (trimmedKeyword.isEmpty()) {
            return loadPublicUsers(role);
        }

        List<PublicUserCardDto> result = new ArrayList<>();

        if (matchesRole(role, "particulier")) {
            result.addAll(
                    particulierRepository.searchPublicByKeyword(trimmedKeyword)
                            .stream()
                            .map(this::mapParticulier)
                            .toList()
            );
        }

        if (matchesRole(role, "employe")) {
            result.addAll(
                    employerRepository.searchPublicByKeyword(trimmedKeyword)
                            .stream()
                            .map(this::mapEmployer)
                            .toList()
            );
        }

        if (matchesRole(role, "entreprise")) {
            result.addAll(
                    responsableEntrepriseRepository.searchPublicByKeyword(trimmedKeyword)
                            .stream()
                            .map(this::mapResponsableEntreprise)
                            .toList()
            );
        }

        return result;
    }

    private List<PublicUserCardDto> loadPublicUsers(String role) {
        List<PublicUserCardDto> result = new ArrayList<>();

        if (matchesRole(role, "particulier")) {
            result.addAll(
                    particulierRepository.findByIsPublicTrue()
                            .stream()
                            .map(this::mapParticulier)
                            .toList()
            );
        }

        if (matchesRole(role, "employe")) {
            result.addAll(
                    employerRepository.findByIsPublicTrue()
                            .stream()
                            .map(this::mapEmployer)
                            .toList()
            );
        }

        if (matchesRole(role, "entreprise")) {
            result.addAll(
                    responsableEntrepriseRepository.findByIsPublicTrue()
                            .stream()
                            .map(this::mapResponsableEntreprise)
                            .toList()
            );
        }

        return result;
    }

    private boolean matchesRole(String requestedRole, String expectedRole) {
        return requestedRole == null || requestedRole.isBlank() || expectedRole.equalsIgnoreCase(requestedRole);
    }

    private PublicUserCardDto mapParticulier(Particulier particulier) {
        return new PublicUserCardDto(
                particulier.getId(),
                "particulier",
                particulier.getNom(),
                particulier.getPrenom(),
                buildFullName(particulier.getNom(), particulier.getPrenom()),
                null,
                null,
                null
        );
    }

    private PublicUserCardDto mapEmployer(Employer employer) {
        return new PublicUserCardDto(
                employer.getId(),
                "employe",
                employer.getNom(),
                employer.getPrenom(),
                buildFullName(employer.getNom(), employer.getPrenom()),
                employer.getJobtitle(),
                employer.getCompanyname(),
                employer.getProfilepicture()
        );
    }

    private PublicUserCardDto mapResponsableEntreprise(ResponsableEntreprise responsableEntreprise) {
        return new PublicUserCardDto(
                responsableEntreprise.getId(),
                "entreprise",
                responsableEntreprise.getNom(),
                null,
                buildFullName(responsableEntreprise.getNom(), null),
                responsableEntreprise.getJobtitle(),
                responsableEntreprise.getCompanyname(),
                responsableEntreprise.getProfilepicture()
        );
    }

    private String buildFullName(String nom, String prenom) {
        String firstPart = prenom == null ? "" : prenom.trim();
        String secondPart = nom == null ? "" : nom.trim();
        return (firstPart + " " + secondPart).trim();
    }
}
