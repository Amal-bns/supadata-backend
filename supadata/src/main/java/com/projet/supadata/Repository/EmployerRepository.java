package com.projet.supadata.Repository;

import com.projet.supadata.Entity.Employer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface EmployerRepository extends JpaRepository<Employer, Long > {

    Employer findEmployerByEmail(String email);

    boolean existsByEmail(String email);

    List<Employer> findByResponsableEntrepriseId(Long id);

    List<Employer> findByIsPublicTrue();

    @Query("""
            select e from Employer e
            where e.isPublic = true
            and (
                lower(coalesce(e.nom, '')) like lower(concat('%', :keyword, '%'))
                or lower(coalesce(e.prenom, '')) like lower(concat('%', :keyword, '%'))
                or lower(coalesce(e.jobtitle, '')) like lower(concat('%', :keyword, '%'))
                or lower(coalesce(e.companyname, '')) like lower(concat('%', :keyword, '%'))
            )
            """)
    List<Employer> searchPublicByKeyword(String keyword);
}
