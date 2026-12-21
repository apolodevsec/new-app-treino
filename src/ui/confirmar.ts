import { Alert } from 'react-native';

/** Pergunta antes de uma ação destrutiva. Injetada nas telas para ser trocada nos testes. */
export type Confirmar = (
  titulo: string,
  mensagem: string,
  textoConfirmar: string,
) => Promise<boolean>;

export const confirmarComAlerta: Confirmar = (titulo, mensagem, textoConfirmar) =>
  new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: textoConfirmar, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
