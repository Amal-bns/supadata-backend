package com.projet.supadata.Repository;

import com.projet.supadata.Entity.Particulier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ParticulierRepository extends JpaRepository<Particulier,Long > {

    boolean existsByEmail(String email);

    Particulier findParticulierByEmail(String email);

    List<Particulier> findByIsPublicTrue();

    @Query("""
            select p from Particulier p
            where p.isPublic = true
            and (
                lower(coalesce(p.nom, '')) like lower(concat('%', :keyword, '%'))
                or lower(coalesce(p.prenom, '')) like lower(concat('%', :keyword, '%'))
            )
            """)
    List<Particulier> searchPublicByKeyword(String keyword);
}
