# Brennkalender-Graph

Die Anwendung beruht auf einem React+NextJS Stack und baut einen Graph für Brennzeiten, lose basierend auf dem CSV Input in `burningCalendar_output.csv`. Die Daten wurden ergänzt um einen "geplanten" Wert als Kontrast zu der gegebenen tatsächlichen Brennzeit, in einem Bereich von +/- 25 Minuten. Außerdem wurden die Daten um einige weitere Jahre ergänzt, um Daten für die Jahres-Aggregation zu erhalten.

Es ist ein interaktiver Graph auf Basis von ReCharts, mit einer automatischen Anzeige der Differenz zwischen geplanter und tatsächlicher Brennzeit. Optional könnte es ausgebaut werden, um die Differenz direkt als dritten Balken im Diagramm zu zeigen.

Über eine einfache Bedienoberfläche ist es möglich die Granularität (Tag/Monat/Jahr) einzustellen, die Anzahl der Datenpunkte im Diagramm zu beschränken und ein Start-Datum zu wählen, um einen Zeitraum von Interesse zu betrachten.

Relevante Pakete:

- NextJS
- MaterialUI
- ReCharts

Das Projekt wurde mit next-create-app erstellt und enthält noch einige der Boilerplate-Konfigurationen.
Es wurde yarn für die Paketverwaltung genutzt, aber sollte auch problemlos mit npm installierbar und ausführbar sein.
