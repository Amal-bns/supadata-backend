package com.projet.supadata.RestController;
import com.projet.supadata.Entity.FichierCsv;
import com.projet.supadata.Repository.FichierCsvRepository;
import com.projet.supadata.Service.FichierCsvService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping(value ="/fichiercsv") // Toutes les URLs commenceront par http://localhost:8081/api/fichiercsv
@CrossOrigin("*")// Autorise Angular (ou d'autres domaines) à appeler cette API

public class FichierCsvRestController {

    @Autowired
    FichierCsvService fichierCsvService;
    // Endpoint pour créer un nouveau FichierCsv associé à un ResponsableEntreprise
    @PostMapping("/rentreprise/{responsableEntrepriseId}")
    public ResponseEntity<FichierCsv> createFichierCsv(
            @PathVariable Long responsableEntrepriseId,
            @RequestBody FichierCsv fichierCsv
    ) {
        FichierCsv created = fichierCsvService.ajouterFichierCsv(responsableEntrepriseId,fichierCsv);
        return ResponseEntity.ok(created);
    }

  // Endpoint pour récupérer un FichierCsv par son ID
    @RequestMapping(value = "/{id}" , method = RequestMethod.GET)
    public Optional<FichierCsv> getFichierCsvById(@PathVariable("id") Long id){

        Optional<FichierCsv> fichierCsv = fichierCsvService.afficherFichierCsvById(id);
        return fichierCsv;
    }
// Endpoint pour récupérer tous les FichierCsv
    @RequestMapping(method = RequestMethod.GET)
    public List<FichierCsv> AfficherFichierCsv(){

        return fichierCsvService.afficherFichierCsv();

    }
 // Endpoint pour telécharger un template Excel pour l'importation des employés
    @GetMapping("/download-template")
    public ResponseEntity<InputStreamResource> downloadTemplate() {
// Générer le template Excel en mémoire
        ByteArrayInputStream file = fichierCsvService.generateExcelTemplate();
// Configurer les en-têtes de la réponse pour le téléchargement
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=employees_template.xlsx")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(file));
    }
// Endpoint pour importer des employésà partir d'un fichier Excel
    @PostMapping("/upload/{entrepriseId}")
    public ResponseEntity<?> uploadEmployees(

            @RequestParam("file") MultipartFile file,
            @PathVariable Long entrepriseId) {

        try {

            fichierCsvService.importEmployeesFromExcel(file, entrepriseId);

            return ResponseEntity.ok("Employees ajoutés avec succès ✅");

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur: " + e.getMessage());
        }
    }
}
