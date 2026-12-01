package com.example.demo.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    private final Path fileStorageLocation;


    // ==========================================
    // CONSTRUCTOR
    // Creates uploads/papers automatically
    // ==========================================

    public FileStorageService(
            @Value("${file.upload-dir}") String uploadDir
    ) {

        this.fileStorageLocation =
                Paths.get(uploadDir)
                        .toAbsolutePath()
                        .normalize();

        try {

            Files.createDirectories(
                    this.fileStorageLocation
            );

        } catch (IOException exception) {

            throw new IllegalStateException(
                    "Could not create the directory for uploaded papers.",
                    exception
            );
        }
    }


    // ==========================================
    // STORE PDF FILE
    // ==========================================

    public String storeFile(
            MultipartFile file
    ) {

        validateFile(file);

        String originalFileName =
                StringUtils.cleanPath(
                        file.getOriginalFilename()
                );

        String extension =
                getExtension(originalFileName);

        String storedFileName =
                UUID.randomUUID()
                        + extension;

        Path targetLocation =
                fileStorageLocation
                        .resolve(storedFileName)
                        .normalize();


        // Security check:
        // File must remain inside upload directory
        if (!targetLocation.startsWith(fileStorageLocation)) {

            throw new IllegalArgumentException(
                    "Invalid file path."
            );
        }


        try (InputStream inputStream =
                     file.getInputStream()) {

            Files.copy(
                    inputStream,
                    targetLocation,
                    StandardCopyOption.REPLACE_EXISTING
            );

        } catch (IOException exception) {

            throw new IllegalStateException(
                    "Could not store PDF file.",
                    exception
            );
        }


        return storedFileName;
    }


    // ==========================================
    // LOAD FILE PATH
    // ==========================================

    public Path loadFileAsPath(
            String fileName
    ) {

        if (fileName == null
                || fileName.isBlank()) {

            throw new IllegalArgumentException(
                    "File name cannot be empty."
            );
        }


        String cleanFileName =
                StringUtils.cleanPath(fileName);


        if (cleanFileName.contains("..")) {

            throw new IllegalArgumentException(
                    "Invalid file name."
            );
        }


        Path filePath =
                fileStorageLocation
                        .resolve(cleanFileName)
                        .normalize();


        if (!filePath.startsWith(fileStorageLocation)) {

            throw new IllegalArgumentException(
                    "Invalid file path."
            );
        }


        return filePath;
    }


    // ==========================================
    // CHECK WHETHER FILE EXISTS
    // ==========================================

    public boolean fileExists(
            String fileName
    ) {

        if (fileName == null
                || fileName.isBlank()) {

            return false;
        }


        try {

            Path path =
                    loadFileAsPath(fileName);

            return Files.exists(path)
                    && Files.isRegularFile(path)
                    && Files.isReadable(path);

        } catch (Exception exception) {

            return false;
        }
    }


    // ==========================================
    // DELETE FILE
    // ==========================================

    public boolean deleteFile(
            String fileName
    ) {

        if (fileName == null
                || fileName.isBlank()) {

            return false;
        }


        try {

            Path path =
                    loadFileAsPath(fileName);

            return Files.deleteIfExists(path);

        } catch (IOException exception) {

            return false;
        }
    }


    // ==========================================
    // FILE VALIDATION
    // ==========================================

    private void validateFile(
            MultipartFile file
    ) {

        if (file == null) {

            throw new IllegalArgumentException(
                    "PDF file is required."
            );
        }


        if (file.isEmpty()) {

            throw new IllegalArgumentException(
                    "PDF file cannot be empty."
            );
        }


        String originalFileName =
                StringUtils.cleanPath(
                        file.getOriginalFilename() == null
                                ? ""
                                : file.getOriginalFilename()
                );


        if (originalFileName.isBlank()) {

            throw new IllegalArgumentException(
                    "File name is missing."
            );
        }


        if (originalFileName.contains("..")) {

            throw new IllegalArgumentException(
                    "Invalid file name."
            );
        }


        String extension =
                getExtension(originalFileName)
                        .toLowerCase(Locale.ROOT);


        if (!extension.equals(".pdf")) {

            throw new IllegalArgumentException(
                    "Only PDF files are allowed."
            );
        }


        String contentType =
                file.getContentType();


        if (contentType != null
                && !contentType.isBlank()
                && !contentType.equalsIgnoreCase(
                        "application/pdf"
                )) {

            throw new IllegalArgumentException(
                    "Only PDF files are allowed."
            );
        }
    }


    // ==========================================
    // GET FILE EXTENSION
    // ==========================================

    private String getExtension(
            String fileName
    ) {

        int dotIndex =
                fileName.lastIndexOf('.');


        if (dotIndex < 0) {

            return "";
        }


        return fileName.substring(dotIndex);
    }
}