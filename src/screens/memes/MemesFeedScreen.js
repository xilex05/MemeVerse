import React, { useMemo } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import MemeCard from '../../components/MemeCard';
import { MEMES } from '../../constants/memes';
import { useTheme } from '../../context/ThemeContext';
import { FONTS } from '../../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  list: { paddingVertical: 8, paddingBottom: 24 },
  headerText: {
    fontSize: 13, color: C.subtext, fontWeight: '600',
    paddingHorizontal: 20, paddingVertical: 8,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
});

const MemesFeedScreen = ({ navigation }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const renderItem = ({ item }) => (
    <MemeCard
      meme={item}
      onViewCaptions={() => navigation.navigate('MemeDetail', { meme: item })}
    />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={MEMES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={styles.headerText}>{MEMES.length} Memes</Text>}
      />
    </View>
  );
};

export default MemesFeedScreen;
