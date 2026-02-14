#!/bin/bash

# Script para iniciar PrendApp con Ngrok
# Uso: ./start-with-ngrok.sh

echo "========================================="
echo "  PrendApp - Inicio con Ngrok"
echo "========================================="
echo ""

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar que estamos en el directorio correcto
cd "$(dirname "$0")/frontend" || exit 1

# Verificar si node_modules existe
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Instalando dependencias...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Error al instalar dependencias${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Dependencias instaladas${NC}"
    echo ""
fi

# Verificar si ngrok está instalado
if ! command -v ngrok &> /dev/null; then
    echo -e "${RED}❌ Ngrok no está instalado${NC}"
    echo ""
    echo "Por favor instala ngrok:"
    echo "  - Windows: choco install ngrok"
    echo "  - Linux/Mac: descarga desde https://ngrok.com/download"
    echo ""
    exit 1
fi

echo -e "${BLUE}🚀 Iniciando servidor Angular...${NC}"
echo ""

# Iniciar Angular en background
npm start &
ANGULAR_PID=$!

# Esperar a que Angular inicie (aproximadamente 10-15 segundos)
echo -e "${YELLOW}⏳ Esperando a que Angular inicie (esto puede tardar unos segundos)...${NC}"
sleep 15

# Verificar si Angular está corriendo
if ! kill -0 $ANGULAR_PID 2>/dev/null; then
    echo -e "${RED}❌ Error: Angular no pudo iniciar${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Angular corriendo en http://localhost:4200${NC}"
echo ""

# Iniciar ngrok
echo -e "${BLUE}🌐 Iniciando Ngrok...${NC}"
echo ""
echo -e "${YELLOW}📱 Usa la URL de Ngrok para acceder desde tu celular${NC}"
echo -e "${YELLOW}   (Busca la línea 'Forwarding' con la URL .ngrok-free.app)${NC}"
echo ""
echo -e "${RED}   Presiona Ctrl+C para detener ambos servicios${NC}"
echo ""

# Función para limpiar al salir
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 Deteniendo servicios...${NC}"
    kill $ANGULAR_PID 2>/dev/null
    echo -e "${GREEN}✅ Servicios detenidos${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Iniciar ngrok (esto bloqueará hasta que presiones Ctrl+C)
ngrok http 4200

# Si ngrok termina, limpiar
cleanup
