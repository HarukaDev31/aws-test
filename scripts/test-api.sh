#!/bin/bash

# Script para probar los endpoints

API_URL="https://1zzb0rcleg.execute-api.us-east-1.amazonaws.com/prod"
# Crear cita
echo "Creating appointment..."
curl -X POST "$API_URL/appointments" \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE"
  }'

# Obtener citas por asegurado
echo "Getting appointments for insured..."
curl -X GET "$API_URL/appointments/insured/12345" \
  -H "Content-Type: application/json"

# Crear cita para Chile
echo "Creating appointment for Chile..."
curl -X POST "$API_URL/appointments" \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "67890",
    "scheduleId": 200,
    "countryISO": "CL"
  }'

# Obtener citas por asegurado de Chile
echo "Getting appointments for insured in Chile..."
curl -X GET "$API_URL/appointments/insured/67890" \
  -H "Content-Type: application/json"

# Probar con datos inválidos
echo "Testing with invalid data..."
curl -X POST "$API_URL/appointments" \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "",
    "scheduleId": -1,
    "countryISO": "XX"
  }'

# Probar endpoint inexistente
echo "Testing non-existent endpoint..."
curl -X GET "$API_URL/appointments/invalid" \
  -H "Content-Type: application/json"

# Probar con método HTTP incorrecto
echo "Testing with wrong HTTP method..."
curl -X PUT "$API_URL/appointments" \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE"
  }'

# Probar con headers incorrectos
echo "Testing with wrong headers..."
curl -X POST "$API_URL/appointments" \
  -H "Content-Type: text/plain" \
  -d "invalid json data"

# Probar rate limiting (múltiples requests)
echo "Testing rate limiting..."
for i in {1..5}; do
  echo "Request $i:"
  curl -X POST "$API_URL/appointments" \
    -H "Content-Type: application/json" \
    -d "{
      \"insuredId\": \"test$i\",
      \"scheduleId\": $i,
      \"countryISO\": \"PE\"
    }"
  echo -e "\n---"
  sleep 1
done

# Probar con diferentes países
echo "Testing different countries..."
countries=("PE" "CL")
for country in "${countries[@]}"; do
  echo "Testing country: $country"
  curl -X POST "$API_URL/appointments" \
    -H "Content-Type: application/json" \
    -d "{
      \"insuredId\": \"test_${country}\",
      \"scheduleId\": 100,
      \"countryISO\": \"$country\"
    }"
  echo -e "\n---"
done
