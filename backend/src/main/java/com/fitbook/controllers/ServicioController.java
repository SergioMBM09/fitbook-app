package com.fitbook.controllers;

import com.fitbook.backend.models.Servicio;
import com.fitbook.repositories.ServicioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/servicios")
@CrossOrigin(origins = "*") 
public class ServicioController {

    @Autowired
    private ServicioRepository servicioRepository;

   
    @GetMapping
    public List<Servicio> listarServicios() {
        return servicioRepository.findAll();
    }

 
    @PostMapping
    public Servicio crearServicio(@RequestBody Servicio servicio) {
        return servicioRepository.save(servicio);
    }


    @PutMapping("/{id}")
    public ResponseEntity<Servicio> editarServicio(@PathVariable Long id, @RequestBody Servicio detallesServicio) {
        return servicioRepository.findById(id)
                .map(servicio -> {
                    servicio.setNombre(detallesServicio.getNombre());
                    servicio.setDescripcion(detallesServicio.getDescripcion());
                    servicio.setPrecio(detallesServicio.getPrecio());
                    return ResponseEntity.ok(servicioRepository.save(servicio));
                }).orElseGet(() -> ResponseEntity.notFound().build());
    }

  
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarServicio(@PathVariable Long id) {
        if (servicioRepository.existsById(id)) {
            servicioRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}