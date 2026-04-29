<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Bulletin de Notes - {{ $etudiant->nom }} {{ $etudiant->prenom }}</title>
    <style>
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            color: #334155;
            margin: 0;
            padding: 0;
            font-size: 12px;
        }
        .header {
            background-color: #002A22;
            color: white;
            padding: 30px;
            text-align: center;
            position: relative;
        }
        .logo {
            position: absolute;
            top: 20px;
            left: 30px;
            width: 60px;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
            text-transform: uppercase;
        }
        .header p {
            margin: 5px 0 0;
            font-size: 14px;
            opacity: 0.8;
        }
        .container {
            padding: 30px;
        }
        .info-section {
            width: 100%;
            margin-bottom: 30px;
        }
        .info-box {
            background-color: #f8fafc;
            padding: 15px;
            border-radius: 8px;
        }
        .student-info h2 {
            margin: 0;
            font-size: 18px;
            color: #0f172a;
        }
        .stats-table {
            width: 100%;
            border-collapse: collapse;
        }
        .stats-box {
            background-color: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        }
        .stats-label {
            font-size: 10px;
            font-weight: bold;
            color: #64748b;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .stats-value {
            font-size: 20px;
            font-weight: bold;
            color: #002A22;
        }
        table.grades-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            border: 1px solid #e2e8f0;
        }
        table.grades-table th {
            background-color: #f8fafc;
            padding: 12px 15px;
            text-align: left;
            font-size: 10px;
            text-transform: uppercase;
            color: #64748b;
            border-bottom: 1px solid #e2e8f0;
        }
        table.grades-table td {
            padding: 12px 15px;
            border-bottom: 1px solid #f1f5f9;
        }
        .mention-badge {
            font-size: 10px;
            font-weight: bold;
            padding: 4px 8px;
            border-radius: 10px;
            display: inline-block;
        }
        .mention-tres-bien { background-color: #d1fae5; color: #065f46; }
        .mention-bien { background-color: #dbeafe; color: #1e40af; }
        .mention-passable { background-color: #fef3c7; color: #92400e; }
        .mention-ajourne { background-color: #fee2e2; color: #991b1b; }
        
        .footer {
            margin-top: 50px;
            width: 100%;
        }
        .observation-box {
            background-color: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            font-style: italic;
        }
        .signature-section {
            text-align: right;
            margin-top: 30px;
        }
        .signature-box {
            display: inline-block;
            text-align: center;
        }
        .signature-placeholder {
            width: 150px;
            height: 80px;
            border: 1px dashed #e2e8f0;
            margin: 10px auto;
        }
    </style>
</head>
<body>
    <div class="header">
        @php
            $logoPath = public_path('3.png');
            $logoData = base64_encode(file_get_contents($logoPath));
            $logoSrc = 'data:image/png;base64,' . $logoData;
        @endphp
        <img src="{{ $logoSrc }}" class="logo" alt="Logo">
        <h1>Bulletin de Notes</h1>
        <p>{{ $semestre->nom_semestre }} | {{ $semestre->annee_universitaire }}</p>
    </div>

    <div class="container">
        <table style="width: 100%; margin-bottom: 30px;">
            <tr>
                <td style="width: 50%; vertical-align: top;">
                    <div class="student-info">
                        <p style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-bottom: 5px;">Informations Étudiant</p>
                        <h2>{{ $etudiant->nom }} {{ $etudiant->prenom }}</h2>
                        <p style="color: #64748b;">ID: {{ $etudiant->id }}</p>
                        <p style="color: #64748b;">Filière: {{ $etudiant->filiere->nom_filiere ?? 'N/A' }}</p>
                        <p style="color: #64748b;">Niveau: {{ $etudiant->niveau->nom_niveau ?? 'N/A' }}</p>
                    </div>
                </td>
                <td style="width: 50%; vertical-align: top;">
                    <table style="width: 100%; border-spacing: 10px 0;">
                        <tr>
                            <td class="stats-box">
                                <p class="stats-label">Moyenne Générale</p>
                                <p class="stats-value">{{ number_format($moyenne_generale, 2) }}</p>
                            </td>
                            <td class="stats-box">
                                <p class="stats-label">Rang</p>
                                <p class="stats-value">{{ $rang ?? '-' }}<span style="font-size: 12px; color: #94a3b8; font-weight: normal;">/{{ $total_etudiants ?? '-' }}</span></p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>

        <div style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-bottom: 10px;">Résultats Académiques</div>
        <table class="grades-table">
            <thead>
                <tr>
                    <th>Matière</th>
                    <th style="text-align: center;">CC (/20)</th>
                    <th style="text-align: center;">Examen (/20)</th>
                    <th style="text-align: center;">Moyenne</th>
                    <th>Mention</th>
                </tr>
            </thead>
            <tbody>
                @foreach($notes as $note)
                <tr>
                    <td style="font-weight: bold; color: #0f172a;">{{ $note->cours->nom_cours }}</td>
                    <td style="text-align: center; color: #64748b;">{{ number_format($note->note_cc, 1) }}</td>
                    <td style="text-align: center; color: #64748b;">{{ number_format($note->note_exam, 1) }}</td>
                    <td style="text-align: center; font-weight: bold; color: #002A22;">{{ number_format($note->moyenne, 2) }}</td>
                    <td>
                        @php
                            $mentionClass = 'mention-ajourne';
                            if ($note->moyenne >= 16) $mentionClass = 'mention-tres-bien';
                            elseif ($note->moyenne >= 14) $mentionClass = 'mention-bien';
                            elseif ($note->moyenne >= 10) $mentionClass = 'mention-passable';
                        @endphp
                        <span class="mention-badge {{ $mentionClass }}">{{ $note->mention }}</span>
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>

        <div class="footer">
            <table style="width: 100%;">
                <tr>
                    <td style="width: 60%; vertical-align: bottom;">
                        <div class="observation-box">
                            <p style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-bottom: 5px; font-style: normal;">Observations</p>
                            <p>@if($moyenne_generale >= 10) Félicitations pour vos résultats. @else Travail insuffisant, doit redoubler d'efforts. @endif</p>
                        </div>
                        <p style="color: #94a3b8; font-size: 10px; margin-top: 15px;">Fait le {{ date('d/m/Y') }} à Paris</p>
                    </td>
                    <td style="width: 40%;">
                        <div class="signature-section">
                            <div class="signature-box">
                                <p style="font-size: 10px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Le Directeur des Études</p>
                                <div class="signature-placeholder"></div>
                                <p style="font-size: 9px; color: #94a3b8; text-transform: uppercase;">Cachet et Signature</p>
                            </div>
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    </div>
</body>
</html>
