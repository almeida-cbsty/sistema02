package mz.aaee.impressao.services;

import java.awt.print.PrinterJob;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import javax.print.PrintService;
import javax.print.PrintServiceLookup;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.printing.PDFPrintable;
import org.apache.pdfbox.printing.Scaling;
import org.springframework.stereotype.Service;

@Service
public class PrinterService {

    public List<String> getAvailablePrinters() {
        List<String> printers = new ArrayList<>();
        PrintService[] printServices = PrintServiceLookup.lookupPrintServices(null, null);

        for (PrintService printService : printServices) {
            printers.add(printService.getName());
        }

        return printers;
    }

    public boolean printDocument(String printerName, String filePath) {
        if (filePath == null || filePath.isEmpty()) {
            throw new IllegalArgumentException("O caminho do arquivo não pode ser nulo ou vazio.");
        }

        File file = new File(filePath);
        if (!file.exists() || !file.isFile()) {
            throw new IllegalArgumentException("O arquivo não existe ou o caminho fornecido não é válido: " + filePath);
        }

        try (PDDocument document = PDDocument.load(file)) {
            PrinterJob printerJob = PrinterJob.getPrinterJob();

            // Procurar pela impressora especificada
            PrintService[] printServices = PrintServiceLookup.lookupPrintServices(null, null);
            PrintService selectedService = null;

            for (PrintService service : printServices) {
                if (service.getName().equalsIgnoreCase(printerName)) {
                    selectedService = service;
                    break;
                }
            }

            if (selectedService == null) {
                throw new IllegalArgumentException("Impressora não encontrada: " + printerName);
            }

            printerJob.setPrintService(selectedService);

            // Configurar o PDFPrintable
            PDFPrintable printable = new PDFPrintable(document, Scaling.SHRINK_TO_FIT);

            // Definir o conteúdo a ser impresso
            printerJob.setPrintable(printable);

            // Iniciar a impressão
            printerJob.print();

            System.out.println("Impressão concluída com sucesso.");
            return true;

        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Erro durante a impressão: " + e.getMessage());
            return false;
        }
    }
}
