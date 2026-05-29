import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  AsyncStorage,
  FlatList,
  Modal,
} from 'react-native';

export default function App() {
  const [currentPage, setCurrentPage] = useState('entry'); // 'entry' or 'draw'
  const [participants, setParticipants] = useState([]);
  const [currentName, setCurrentName] = useState('');
  const [currentTickets, setCurrentTickets] = useState(['', '', '', '', '']);
  
  // 9 Prize Types
  const [prizes, setPrizes] = useState({
    firstPrize: '',
    secondPrize: '',
    thirdPrize: '',
    special: '',
    last5Digits: [],
    last4Digits: [],
    last3Digits: [],
    plusMinusOne: [],
    last2Digits: '',
  });

  const [winners, setWinners] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedParticipantId, setSelectedParticipantId] = useState(null);

  // Load data from AsyncStorage
  useEffect(() => {
    loadData();
  }, []);

  // Save data to AsyncStorage
  useEffect(() => {
    saveData();
  }, [participants, prizes]);

  const saveData = async () => {
    try {
      await AsyncStorage.setItem('participants', JSON.stringify(participants));
      await AsyncStorage.setItem('prizes', JSON.stringify(prizes));
    } catch (error) {
      console.log('Save error:', error);
    }
  };

  const loadData = async () => {
    try {
      const savedParticipants = await AsyncStorage.getItem('participants');
      const savedPrizes = await AsyncStorage.getItem('prizes');
      if (savedParticipants) setParticipants(JSON.parse(savedParticipants));
      if (savedPrizes) setPrizes(JSON.parse(savedPrizes));
    } catch (error) {
      console.log('Load error:', error);
    }
  };

  const addParticipant = () => {
    if (!currentName.trim()) {
      Alert.alert('အကြောင်းကြားချက်', 'အမည်ထည့်သွင်းပါ');
      return;
    }

    const validTickets = currentTickets.filter(t => t.trim() !== '');
    if (validTickets.length === 0) {
      Alert.alert('အကြောင်းကြားချက်', 'အနည်းဆုံး ထီနံပါတ်တစ်ခု ထည့်သွင်းပါ');
      return;
    }

    const newParticipant = {
      id: Date.now(),
      name: currentName,
      tickets: validTickets,
    };

    setParticipants([...participants, newParticipant]);
    setCurrentName('');
    setCurrentTickets(['', '', '', '', '']);
    Alert.alert('အောင်မြင်', `${currentName} အား ထည့်သွင်းပြီးပါပြီ`);
  };

  const updateTicket = (index, value) => {
    const newTickets = [...currentTickets];
    newTickets[index] = value;
    setCurrentTickets(newTickets);
  };

  const updatePrizeArray = (prizeType, index, value) => {
    const newPrizes = { ...prizes };
    const arr = [...newPrizes[prizeType]];
    arr[index] = value;
    newPrizes[prizeType] = arr;
    setPrizes(newPrizes);
  };

  const updatePrizeSingle = (prizeType, value) => {
    setPrizes({ ...prizes, [prizeType]: value });
  };

  const getLastDigits = (number, digits) => {
    if (!number) return '';
    return number.toString().slice(-digits);
  };

  const checkWinners = () => {
    const matchedWinners = [];

    participants.forEach(participant => {
      participant.tickets.forEach(ticket => {
        let prizeType = null;
        let prizeLevel = 0;

        // 1. ပထမဆု (First Prize)
        if (ticket === prizes.firstPrize) {
          prizeType = 'ပထမဆု';
          prizeLevel = 1;
        }
        // 2. ဒုတိယဆု (Second Prize)
        else if (ticket === prizes.secondPrize) {
          prizeType = 'ဒုတိယဆု';
          prizeLevel = 2;
        }
        // 3. တတိယဆု (Third Prize)
        else if (ticket === prizes.thirdPrize) {
          prizeType = 'တတိယဆု';
          prizeLevel = 3;
        }
        // 4. နောက်ဆုံးဂဏန်း(၅)လုံးတူဆု (Last 5 Digits)
        else if (prizes.last5Digits.length > 0 && prizes.last5Digits.includes(getLastDigits(ticket, 5))) {
          prizeType = 'ဆုကြီး(၃)ဆု၏ နောက်ဆုံးဂဏန်း(၅)လုံးတူဆု';
          prizeLevel = 4;
        }
        // 5. နောက်ဆုံးဂဏန်း(၄)လုံးတူဆု (Last 4 Digits)
        else if (prizes.last4Digits.length > 0 && prizes.last4Digits.includes(getLastDigits(ticket, 4))) {
          prizeType = 'ဆုကြီး(၃)ဆု၏ နောက်ဆုံးဂဏန်း(၄)လုံးတူဆု';
          prizeLevel = 5;
        }
        // 6. နောက်ဆုံးဂဏန်း(၃)လုံးတူဆု (Last 3 Digits)
        else if (prizes.last3Digits.length > 0 && prizes.last3Digits.includes(getLastDigits(ticket, 3))) {
          prizeType = 'ဆုကြီး(၃)ဆု၏ နောက်ဆုံးဂဏန်း(၃)လုံးတူဆု';
          prizeLevel = 6;
        }
        // 7. +/-(1) တူဆု (Plus/Minus 1)
        else if (prizes.plusMinusOne.length > 0) {
          const ticketNum = parseInt(ticket);
          for (let pm of prizes.plusMinusOne) {
            const pmNum = parseInt(pm);
            if (ticketNum === pmNum + 1 || ticketNum === pmNum - 1) {
              prizeType = 'ဆုကြီး(၃)ဆု၏ +/-(1) တူဆု';
              prizeLevel = 7;
              break;
            }
          }
        }
        // 8. အထူးဆု (Special Prize)
        else if (ticket === prizes.special) {
          prizeType = 'အထူးဆု';
          prizeLevel = 8;
        }
        // 9. ပထမဆုကြီး၏ နောက်ဆုံးဂဏန်း(၂)လုံးတူဆု (Last 2 Digits of 1st Prize)
        else if (prizes.last2Digits && getLastDigits(ticket, 2) === prizes.last2Digits) {
          prizeType = 'ပထမဆုကြီး၏ နောက်ဆုံးဂဏန်း(၂)လုံးတူဆု';
          prizeLevel = 9;
        }

        if (prizeType) {
          matchedWinners.push({
            name: participant.name,
            ticket: ticket,
            prizeType: prizeType,
            prizeLevel: prizeLevel,
            id: `${participant.id}-${ticket}-${prizeLevel}`,
          });
        }
      });
    });

    // Sort by prize level
    matchedWinners.sort((a, b) => a.prizeLevel - b.prizeLevel);
    setWinners(matchedWinners);

    if (matchedWinners.length === 0) {
      Alert.alert('ရလဒ်', 'ပေါက်မဲ မရှိပါ');
    }
  };

  const deleteParticipant = (id) => {
    setParticipants(participants.filter(p => p.id !== id));
    setShowDeleteModal(false);
  };

  const clearAll = () => {
    Alert.alert('အတည်ပြုခြင်း', 'အချက်အလက်အားလုံး ဖျက်မည်ですか?', [
      { text: 'ဖျက်မည်', onPress: () => {
        setParticipants([]);
        setPrizes({
          firstPrize: '',
          secondPrize: '',
          thirdPrize: '',
          special: '',
          last5Digits: [],
          last4Digits: [],
          last3Digits: [],
          plusMinusOne: [],
          last2Digits: '',
        });
        setWinners([]);
      }},
      { text: 'ပယ်ဖျက်ခြင်း ရပ်စဲ' }
    ]);
  };

  const getPrizeColor = (prizeLevel) => {
    const colors = {
      1: '#FFD700', // Gold
      2: '#C0C0C0', // Silver
      3: '#CD7F32', // Bronze
      4: '#FF6B6B',
      5: '#FF8C42',
      6: '#FFA500',
      7: '#FFD93D',
      8: '#6BCB77',
      9: '#4D96FF',
    };
    return colors[prizeLevel] || '#E0E0E0';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ထီ</Text>
        <Text style={styles.headerSubtitle}>ထီကံစမ်းခြင်း အပ်ပလီကေးရှင်း</Text>
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, currentPage === 'entry' && styles.activeTab]}
          onPress={() => setCurrentPage('entry')}
        >
          <Text style={[styles.tabText, currentPage === 'entry' && styles.activeTabText]}>
            ထီမှတ်တမ်း
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, currentPage === 'draw' && styles.activeTab]}
          onPress={() => setCurrentPage('draw')}
        >
          <Text style={[styles.tabText, currentPage === 'draw' && styles.activeTabText]}>
            ပေါက်မဲ စစ်ဆေးခြင်း
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {currentPage === 'entry' ? (
          // Entry Page
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ထီကံစမ်းသူ အမည်</Text>
            <TextInput
              style={styles.input}
              placeholder="အမည်ထည့်သွင်းပါ"
              value={currentName}
              onChangeText={setCurrentName}
              placeholderTextColor="#999"
            />

            <Text style={styles.sectionTitle}>ထီနံပါတ်များ (၅ ခု အထိ)</Text>
            {currentTickets.map((ticket, index) => (
              <TextInput
                key={index}
                style={styles.input}
                placeholder={`ထီနံပါတ် ${index + 1}`}
                value={ticket}
                onChangeText={(value) => updateTicket(index, value)}
                placeholderTextColor="#999"
              />
            ))}

            <TouchableOpacity style={styles.addButton} onPress={addParticipant}>
              <Text style={styles.addButtonText}>ထည့်သွင်းခြင်း</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>မှတ်တမ်းများ ({participants.length})</Text>
            {participants.length === 0 ? (
              <Text style={styles.emptyText}>မှတ်တမ်း မရှိသေးပါ</Text>
            ) : (
              participants.map(participant => (
                <View key={participant.id} style={styles.participantCard}>
                  <Text style={styles.participantName}>{participant.name}</Text>
                  <Text style={styles.ticketsText}>
                    ထီ: {participant.tickets.join(', ')}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedParticipantId(participant.id);
                      setShowDeleteModal(true);
                    }}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteButtonText}>ဖျက်မည်</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

            {participants.length > 0 && (
              <TouchableOpacity style={styles.clearButton} onPress={clearAll}>
                <Text style={styles.clearButtonText}>အားလုံး ဖျက်မည်</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          // Draw Page
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ပထမဆု</Text>
            <TextInput
              style={styles.input}
              placeholder="ပထမဆု နံပါတ်"
              value={prizes.firstPrize}
              onChangeText={(value) => updatePrizeSingle('firstPrize', value)}
              placeholderTextColor="#999"
            />

            <Text style={styles.sectionTitle}>ဒုတိယဆု</Text>
            <TextInput
              style={styles.input}
              placeholder="ဒုတိယဆု နံပါတ်"
              value={prizes.secondPrize}
              onChangeText={(value) => updatePrizeSingle('secondPrize', value)}
              placeholderTextColor="#999"
            />

            <Text style={styles.sectionTitle}>တတိယဆု</Text>
            <TextInput
              style={styles.input}
              placeholder="တတိယဆု နံပါတ်"
              value={prizes.thirdPrize}
              onChangeText={(value) => updatePrizeSingle('thirdPrize', value)}
              placeholderTextColor="#999"
            />

            <Text style={styles.sectionTitle}>အထူးဆု</Text>
            <TextInput
              style={styles.input}
              placeholder="အထူးဆု နံပါတ်"
              value={prizes.special}
              onChangeText={(value) => updatePrizeSingle('special', value)}
              placeholderTextColor="#999"
            />

            <Text style={styles.sectionTitle}>ဆုကြီး(၃)ဆု၏ နောက်ဆုံးဂဏန်း(၅)လုံးတူဆု</Text>
            {[0, 1, 2].map((index) => (
              <TextInput
                key={`last5-${index}`}
                style={styles.input}
                placeholder={`နံပါတ် ${index + 1}`}
                value={prizes.last5Digits[index] || ''}
                onChangeText={(value) => updatePrizeArray('last5Digits', index, value)}
                placeholderTextColor="#999"
              />
            ))}

            <Text style={styles.sectionTitle}>ဆုကြီး(၃)ဆု၏ နောက်ဆုံးဂဏန်း(၄)လုံးတူဆု</Text>
            {[0, 1, 2].map((index) => (
              <TextInput
                key={`last4-${index}`}
                style={styles.input}
                placeholder={`နံပါတ် ${index + 1}`}
                value={prizes.last4Digits[index] || ''}
                onChangeText={(value) => updatePrizeArray('last4Digits', index, value)}
                placeholderTextColor="#999"
              />
            ))}

            <Text style={styles.sectionTitle}>ဆုကြီး(၃)ဆု၏ နောက်ဆုံးဂဏန်း(၃)လုံးတူဆု</Text>
            {[0, 1, 2].map((index) => (
              <TextInput
                key={`last3-${index}`}
                style={styles.input}
                placeholder={`နံပါတ် ${index + 1}`}
                value={prizes.last3Digits[index] || ''}
                onChangeText={(value) => updatePrizeArray('last3Digits', index, value)}
                placeholderTextColor="#999"
              />
            ))}

            <Text style={styles.sectionTitle}>ဆုကြီး(၃)ဆု၏ +/-(1) တူဆု</Text>
            {[0, 1, 2].map((index) => (
              <TextInput
                key={`pm-${index}`}
                style={styles.input}
                placeholder={`နံပါတ် ${index + 1}`}
                value={prizes.plusMinusOne[index] || ''}
                onChangeText={(value) => updatePrizeArray('plusMinusOne', index, value)}
                placeholderTextColor="#999"
              />
            ))}

            <Text style={styles.sectionTitle}>ပထမဆုကြီး၏ နောက်ဆုံးဂဏန်း(၂)လုံး</Text>
            <TextInput
              style={styles.input}
              placeholder="နောက်ဆုံးဂဏန်း(၂)လုံး"
              value={prizes.last2Digits}
              onChangeText={(value) => updatePrizeSingle('last2Digits', value)}
              placeholderTextColor="#999"
            />

            <TouchableOpacity style={styles.checkButton} onPress={checkWinners}>
              <Text style={styles.checkButtonText}>ပေါက်မဲ စစ်ဆေးခြင်း</Text>
            </TouchableOpacity>

            {winners.length > 0 && (
              <View style={styles.winnersSection}>
                <Text style={styles.winnersTitle}>🎉 အနိုင်ရသူများ 🎉</Text>
                <FlatList
                  scrollEnabled={false}
                  data={winners}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <View style={[styles.winnerCard, { borderLeftColor: getPrizeColor(item.prizeLevel) }]}>
                      <Text style={styles.winnerName}>{item.name}</Text>
                      <Text style={styles.winnerTicket}>ထီ: {item.ticket}</Text>
                      <Text style={[styles.prizeType, { color: getPrizeColor(item.prizeLevel) }]}>
                        {item.prizeType}
                      </Text>
                    </View>
                  )}
                />
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>အတည်ပြုခြင်း</Text>
            <Text style={styles.modalMessage}>ဤမှတ်တမ်းကို ဖျက်မည်ですか?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.modalButtonTextCancel}>ပယ်ဖျက်ခြင်း ရပ်စဲ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonDelete}
                onPress={() => deleteParticipant(selectedParticipantId)}
              >
                <Text style={styles.modalButtonTextDelete}>ဖျက်မည်</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#d32f2f',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#d32f2f',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    marginTop: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 14,
    color: '#333',
  },
  addButton: {
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkButton: {
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  checkButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  participantCard: {
    backgroundColor: '#f9f9f9',
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  participantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 5,
  },
  ticketsText: {
    fontSize: 13,
    color: '#555',
    marginBottom: 8,
  },
  deleteButton: {
    backgroundColor: '#ffebee',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    color: '#d32f2f',
    fontSize: 12,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#ffcdd2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  clearButtonText: {
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20,
  },
  winnersSection: {
    marginTop: 20,
    backgroundColor: '#fff3e0',
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d32f2f',
  },
  winnersTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 12,
    textAlign: 'center',
  },
  winnerCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  winnerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 4,
  },
  winnerTicket: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  prizeType: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  modalButtonCancel: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
  },
  modalButtonDelete: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#d32f2f',
    alignItems: 'center',
  },
  modalButtonTextCancel: {
    color: '#333',
    fontWeight: '600',
  },
  modalButtonTextDelete: {
    color: '#fff',
    fontWeight: '600',
  },
});
