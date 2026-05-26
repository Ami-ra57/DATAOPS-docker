#!/bin/bash

# On récupère la date du jour pour nommer le fichier de sauvegarde
DATE=$(date +%Y-%m-%d_%H-%M-%S)
FILENAME="backups/backup_$DATE.sql"

echo "Démarrage de la sauvegarde..."

# Demande à Docker de faire l'exportation SQL
docker exec mysql_db mysqldump -u root -proot --all-databases > $FILENAME

echo "Sauvegarde terminée avec succès ! Fichier créé : $FILENAME"