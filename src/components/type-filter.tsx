import { ScrollView, Pressable, Text } from "react-native";
import * as AC from "@bacons/apple-colors";
import { ALL_TYPES, getTypeColor, capitalize } from "@/utils/pokemon-types";

interface TypeFilterProps {
  selectedType: string | null;
  onSelectType: (type: string | null) => void;
}

export default function TypeFilter({ selectedType, onSelectType }: TypeFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      style={{ flexGrow: 0 }}
    >
      <Pressable
        onPress={() => onSelectType(null)}
        style={{
          backgroundColor: selectedType === null ? AC.systemBlue : AC.tertiarySystemFill,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
          borderCurve: "continuous",
        }}
      >
        <Text
          style={{
            color: selectedType === null ? "#fff" : AC.label,
            fontSize: 14,
            fontWeight: "600",
          }}
        >
          All
        </Text>
      </Pressable>
      {ALL_TYPES.map((type) => (
        <Pressable
          key={type}
          onPress={() => onSelectType(type === selectedType ? null : type)}
          style={{
            backgroundColor: selectedType === type ? getTypeColor(type) : AC.tertiarySystemFill,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 20,
            borderCurve: "continuous",
          }}
        >
          <Text
            style={{
              color: selectedType === type ? "#fff" : AC.label,
              fontSize: 14,
              fontWeight: "600",
            }}
          >
            {capitalize(type)}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
