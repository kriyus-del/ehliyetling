import { Ionicons } from '@expo/vector-icons';
import React, { createContext, useCallback, useContext, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { DuoButton } from '../components/DuoButton';
import { triggerTapHaptic } from '../utils/haptics';
import { useApp } from './AppContext';

export type DialogTone = 'primary' | 'danger' | 'warning' | 'info' | 'purple';

export interface DialogAction {
  label: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface DialogOptions {
  title: string;
  message: string;
  tone?: DialogTone;
  icon?: string;
  actions?: DialogAction[];
}

interface DialogContextValue {
  showDialog: (options: DialogOptions) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export const AppDialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, progress } = useApp();
  const [dialog, setDialog] = useState<DialogOptions | null>(null);
  const hapticsOn = progress.settings.hapticsEnabled;

  const showDialog = useCallback((options: DialogOptions) => {
    setDialog(options);
  }, []);

  const close = useCallback(() => {
    setDialog(null);
  }, []);

  const toneConfig = (() => {
    const tone = dialog?.tone ?? 'primary';
    if (tone === 'danger') {
      return {
        color: theme.danger,
        dark: theme.dangerDark,
        soft: theme.dangerSoft,
        defaultIcon: 'alert-circle',
      };
    }
    if (tone === 'warning') {
      return {
        color: '#F59E0B',
        dark: '#B45309',
        soft: theme.warningSoft,
        defaultIcon: 'warning',
      };
    }
    if (tone === 'info') {
      return {
        color: theme.secondary,
        dark: theme.secondaryDark,
        soft: theme.isDark ? '#142D3B' : '#E0F2FE',
        defaultIcon: 'information-circle',
      };
    }
    if (tone === 'purple') {
      return {
        color: '#8B5CF6',
        dark: '#6D28D9',
        soft: theme.isDark ? '#261A42' : '#F3E8FF',
        defaultIcon: 'construct',
      };
    }
    return {
      color: theme.primary,
      dark: theme.primaryDark,
      soft: theme.primarySoft,
      defaultIcon: 'checkmark-circle',
    };
  })();

  const actions: DialogAction[] =
    dialog?.actions && dialog.actions.length > 0
      ? dialog.actions
      : [{ label: 'TAMAM', style: 'default' }];

  const handleAction = (action: DialogAction) => {
    triggerTapHaptic(hapticsOn);
    close();
    if (action.onPress) {
      // Run after modal state begins closing for snappy UX
      setTimeout(() => action.onPress?.(), 20);
    }
  };

  return (
    <DialogContext.Provider value={{ showDialog }}>
      {children}

      <Modal
        visible={!!dialog}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <Pressable style={styles.backdrop} onPress={close}>
          <Pressable
            onPress={() => {}}
            style={[
              styles.card,
              {
                backgroundColor: theme.surface,
                borderColor: toneConfig.color,
              },
            ]}
          >
            {dialog && (
              <>
                <View style={[styles.iconRing, { backgroundColor: toneConfig.soft }]}>
                  <Ionicons
                    name={(dialog.icon ?? toneConfig.defaultIcon) as any}
                    size={30}
                    color={toneConfig.color}
                  />
                </View>

                <Text style={[styles.title, { color: theme.text }]}>{dialog.title}</Text>
                <Text style={[styles.message, { color: theme.textSecondary }]}>
                  {dialog.message}
                </Text>

                <View
                  style={[
                    styles.actionsWrap,
                    actions.length === 2 && styles.actionsRow,
                  ]}
                >
                  {actions.map((act, idx) => {
                    const isCancel = act.style === 'cancel';
                    const isDestructive = act.style === 'destructive';
                    return (
                      <DuoButton
                        key={`${act.label}_${idx}`}
                        title={act.label.toUpperCase()}
                        outline={isCancel}
                        outlineBorderColor={theme.borderStrong}
                        textColor={isCancel ? theme.textSecondary : '#FFFFFF'}
                        color={
                          isDestructive
                            ? theme.danger
                            : toneConfig.color
                        }
                        shadowColor={
                          isDestructive
                            ? theme.dangerDark
                            : toneConfig.dark
                        }
                        onPress={() => handleAction(act)}
                        style={[
                          styles.actionBtn,
                          actions.length === 2 && { flex: 1 },
                        ]}
                      />
                    );
                  })}
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </DialogContext.Provider>
  );
};

export const useDialog = () => {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialog must be used inside AppDialogProvider');
  return ctx;
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 370,
    borderRadius: 26,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 22,
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  iconRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 24,
  },
  message: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  actionsWrap: {
    width: '100%',
    gap: 10,
  },
  actionsRow: {
    flexDirection: 'row',
  },
  actionBtn: {
    paddingVertical: 11,
  },
});
