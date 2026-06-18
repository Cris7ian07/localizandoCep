import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  ScrollView 
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';

export default function App() {
  const [cep, setCep] = useState('');
  const [loading, setLoading] = useState(false);
  const [endereco, setEndereco] = useState(null);
  const [coordenadas, setCoordenadas] = useState(null);

  
  const buscarDados = async () => {
    
    if (cep.replace(/\D/g, '').length !== 8) {
      Alert.alert('Erro', 'Por favor, digite um CEP válido com 8 dígitos.');
      return;
    }

    setLoading(true);
    setEndereco(null);
    setCoordenadas(null);

    try {
      
      const responseViaCep = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const dataViaCep = await responseViaCep.json();

      if (dataViaCep.erro) {
        Alert.alert('Erro', 'CEP não encontrado.');
        setLoading(false);
        return;
      }

      
      setEndereco(dataViaCep);

      
      const logradouro = dataViaCep.logradouro ? `${dataViaCep.logradouro},` : '';
      const query = `${logradouro}${dataViaCep.localidade},${dataViaCep.uf},Brasil`;
      
      
      const responseNominatim = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'AppLocalizaCEP' 
          }
        }
      );
      const dataNominatim = await responseNominatim.json();

      if (dataNominatim && dataNominatim.length > 0) {
        
        setCoordenadas({
          latitude: parseFloat(dataNominatim[0].lat),
          longitude: parseFloat(dataNominatim[0].lon),
          latitudeDelta: 0.01, 
          longitudeDelta: 0.01,
        });
      } else {
        Alert.alert('Aviso', 'Endereço encontrado, mas não foi possível obter as coordenadas no mapa.');
      }

    } catch (error) {
      Alert.alert('Erro', 'Ocorreu um erro ao buscar os dados. Tente novamente.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Digite o CEP</Text>
      
  
      <TextInput
        style={styles.input}
        placeholder="Ex: 17600000"
        value={cep}
        onChangeText={setCep}
        keyboardType="numeric"
        maxLength={9}
      />
      
      <TouchableOpacity style={styles.button} onPress={buscarDados} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#2878f0" />
        ) : (
          <Text style={styles.buttonText}>BUSCAR</Text>
        )}
      </TouchableOpacity>

      
      {coordenadas && (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            region={coordenadas}
          >
            <Marker 
              coordinate={{
                latitude: coordenadas.latitude,
                longitude: coordenadas.longitude
              }}
              title={endereco?.logradouro || "Localização"}
              description={endereco?.bairro}
            />
          </MapView>
        </View>
      )}

      
      {endereco && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Endereço Encontrado:</Text>
          
          <Text style={styles.label}>Rua: <Text style={styles.value}>{endereco.logradouro || 'N/A'}</Text></Text>
          <Text style={styles.label}>Bairro: <Text style={styles.value}>{endereco.bairro || 'N/A'}</Text></Text>
          <Text style={styles.label}>Cidade: <Text style={styles.value}>{endereco.localidade}</Text></Text>
          <Text style={styles.label}>Estado: <Text style={styles.value}>{endereco.uf}</Text></Text>
          <Text style={styles.label}>CEP: <Text style={styles.value}>{endereco.cep}</Text></Text>
        </View>
      )}
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#ec730f',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#272222',
  },
  input: {
    backgroundColor: '#6f746f',
    borderWidth: 1,
    borderColor: '#0ef55b',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#c1c6cc',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#aca6a6',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mapContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#8a8787',
    marginBottom: 20,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    backgroundColor: '#eb0707',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#520404',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#007AFF',
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#c9c1c1',
    marginBottom: 6,
  },
  value: {
    fontWeight: 'normal',
    color: '#a8a3a3',
  },
});