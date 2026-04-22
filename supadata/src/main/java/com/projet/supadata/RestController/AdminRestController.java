package com.projet.supadata.RestController;

import com.projet.supadata.Entity.Admin;
import com.projet.supadata.Repository.AdminRepository;
import com.projet.supadata.Service.AdminService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController // Indique que cette classe va exposer des services Web (API)
@RequestMapping(value = "/admin") // Toutes les URLs commenceront par http://localhost:8081/api/admin
@CrossOrigin("*") // Autorise Angular (ou d'autres domaines) à appeler cette API
public class AdminRestController {

    // Utilisé pour hacher (crypter) les mots de passe avant de les stocker
    private BCryptPasswordEncoder bCryptPasswordEncoder = new BCryptPasswordEncoder();

    @Autowired
    AdminRepository adminRepository;

    @Autowired
    AdminService adminService;

    /**
     * AJOUTER UN ADMIN
     * On vérifie si l'email existe, sinon on crypte le mot de passe et on enregistre.
     */
    @RequestMapping(method = RequestMethod.POST )
    ResponseEntity<?> AjouterAdmin (@RequestBody Admin admin){
        HashMap<String, Object> response = new HashMap<>();
        if(adminRepository.existsByEmail(admin.getEmail())){
            response.put("message", "email exist deja !");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } else {
            // Hachage du mot de passe pour la sécurité
            admin.setPwd(this.bCryptPasswordEncoder.encode(admin.getPwd()));
            Admin savedUser = adminRepository.save(admin);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
        }
    }

    // AFFICHER TOUS LES ADMINS
    @RequestMapping(method = RequestMethod.GET)
    public List<Admin> AfficherAdmin(){
        return adminService.AfficherAdmin();
    }

    // SUPPRIMER UN ADMIN PAR ID
    @RequestMapping(value = "/{id}", method = RequestMethod.DELETE )
    public void SupprimerAdmin(@PathVariable("id") Long id){
        adminService.supprimerAdmin(id);
    }

    // RÉCUPÉRER UN SEUL ADMIN
    @RequestMapping(value = "/{id}" , method = RequestMethod.GET)
    public Optional<Admin> getAdminById(@PathVariable("id") Long id){
        return adminService.AfficherAdminById(id);
    }

    // MODIFIER UN ADMIN
    @RequestMapping(value = "/{id}" ,method = RequestMethod.PUT)
    public Admin ModifierAdmin(@PathVariable("id")Long id, @RequestBody Admin admin){
        // On re-crypte le mot de passe si celui-ci a été modifié
        admin.setPwd(this.bCryptPasswordEncoder.encode(admin.getPwd()));
        return adminService.Modifier(admin);
    }

    /**
     * LOGIN ADMIN & GÉNÉRATION DE TOKEN (JWT)
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> loginAdmin(@RequestBody Admin admin) {
        HashMap<String, Object> response = new HashMap<>();

        // 1. Chercher l'admin par son email
        Admin userFromDB = adminRepository.findAdminByEmail(admin.getEmail());

        if (userFromDB == null) {
            response.put("message", "Admin not found!");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } else {
            // 2. Comparer le mot de passe saisi avec celui (haché) en base de données
            boolean compare = this.bCryptPasswordEncoder.matches(admin.getPwd(), userFromDB.getPwd());

            if (!compare) {
                response.put("message", "Password incorrect!");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            } else {
                // 3. Si tout est OK, on génère un jeton JWT
                String token = Jwts.builder()
                        .claim("data", userFromDB) // On met les infos de l'admin dans le token
                        .signWith(SignatureAlgorithm.HS256, "SECRET") // On signe avec une clé secrète
                        .compact();

                response.put("token", token);
                response.put("role", userFromDB.getRole());
                return ResponseEntity.status(HttpStatus.OK).body(response);
            }
        }
    }
}