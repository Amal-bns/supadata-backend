package com.projet.supadata.Repository;

import com.projet.supadata.Entity.ResponsableEntreprise;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ResponsableEntrepriseRepository extends JpaRepository<ResponsableEntreprise, Long> {


    boolean existsByEmail(String email);

    ResponsableEntreprise findResponsableEntrepriseByEmail(String email);

    List<ResponsableEntreprise> findByIsPublicTrue();

    @Query("""
            select r from ResponsableEntreprise r
            where r.isPublic = true
            and (
                lower(coalesce(r.nom, '')) like lower(concat('%', :keyword, '%'))
                or lower(coalesce(r.jobtitle, '')) like lower(concat('%', :keyword, '%'))
                or lower(coalesce(r.companyname, '')) like lower(concat('%', :keyword, '%'))
            )
            """)
    List<ResponsableEntreprise> searchPublicByKeyword(String keyword);
}
