import { LDObserve } from '@launchdarkly/observability-react-native';

import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { ImageSourcePropType, Platform, StyleSheet, View } from "react-native";

import Button from '@/components/Button';
import CircleButton from '@/components/CircleButton';
import EmojiList from '@/components/EmojiList';
import EmojiPicker from '@/components/EmojiPicker';
import EmojiSticker from '@/components/EmojiSticker';
import IconButton from '@/components/IconButton';
import ImageViewer from '@/components/ImageViewer';
import domtoimage from 'dom-to-image';

import * as MediaLibrary from 'expo-media-library';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { captureRef } from 'react-native-view-shot';

const PlaceholderImage = require('@/assets/images/background-image.png');

export default function Index() {
  const [status, requestPermission] = MediaLibrary.usePermissions();
  const imageRef = useRef<View>(null);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [showAppOptions, setShowAppOptions] = useState<boolean>(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [pickedEmoji, setPickedEmoji] = useState<ImageSourcePropType | undefined>(undefined);

  // Test metric to verify observability is working
  useEffect(() => {
    try {
      LDObserve.recordMetric({ 
        name: "app.componentMounted", 
        value: 1,
        attributes: {
          platform: Platform.OS,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.log('Failed to record component mounted metric:', error);
    }
  }, []);

  const triggerRecordedError = () => {
    try {
      throw new Error("Simulated controlled error from RN app");
    } catch (e) {
      LDObserve.recordError(e as Error, { feature: "test-button" });
      alert('You intentionally threw an error')
    }
  };

  const pickImageAsync = async () => {
    const start = Date.now();
    
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    })

    const elapsed = Date.now() - start;

    try {
      LDObserve.recordMetric({ name: "imagePicker.elapsedTimeMs", value: elapsed });
    } catch (error) {
      console.log('Failed to record elapsed time metric:', error);
    }

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setShowAppOptions(true);

      // Track successful image selection
      try {
        LDObserve.recordMetric({ 
          name: "imagePicker.success", 
          value: 1,
          attributes: {
            imageWidth: result.assets[0].width,
            imageHeight: result.assets[0].height,
            elapsedTime: elapsed
          }
        });
      } catch (error) {
        console.log('Failed to record success metric:', error);
      }
    } else {
      // Track image picker cancellation
      try {
        LDObserve.recordMetric({ 
          name: "imagePicker.cancelled", 
          value: 1,
          attributes: {
            elapsedTime: elapsed
          }
        });
      } catch (error) {
        console.log('Failed to record cancelled metric:', error);
      }
      alert('You did not select any image.')
    }
  }

  const onReset = () => {
    setShowAppOptions(false);
    setPickedEmoji(undefined);
    setSelectedImage(undefined);
  };

  const onAddSticker = () => {
    setIsModalVisible(true);
  };

  const onModalClose = () => {
    setIsModalVisible(false);
  }

  const onSaveImageAsync = async () => {
    if (Platform.OS !== 'web') {
      try {
        const localUri = await captureRef(imageRef, {
          height: 440,
          quality: 1,
        });

        await MediaLibrary.saveToLibraryAsync(localUri);
        if (localUri) {
          alert('Saved!');
        }
      } catch (e) {
        console.log(e);
      }
    } else {
        try {
          const dataUrl = await domtoimage.toJpeg(imageRef.current, {
            quality: 0.95,
            width: 320,
            height: 440,
          });

          let link = document.createElement('a');
          link.download = 'meme-sticker.jpeg';
          link.href = dataUrl;
          link.click();
        } catch (e) {
          console.log(e);
        }
    }
  };

  if (status === null) {
    requestPermission();
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.imageContainer}> 
                <View ref={imageRef} collapsable={false}>
          <ImageViewer imgSource={PlaceholderImage} selectedImage={selectedImage} />
          {pickedEmoji && <EmojiSticker imageSize={40} stickerSource={pickedEmoji} />}
        </View>
      </View>
      {showAppOptions ? (
        <View style={styles.optionsContainer}>
          <View style={styles.optionsRow}>
            <IconButton icon="refresh" label="Reset" onPress={onReset} />
            <CircleButton onPress={onAddSticker} />
            <IconButton icon="save-alt" label="Save" onPress={onSaveImageAsync} />
          </View>
       </View>
      ) : (
      <View style={styles.footerContainer}>
        <Button theme="primary" label="Choose a photo" onPress={pickImageAsync} />
        <Button label="Use this photo" onPress={() => setShowAppOptions(true)}/>
        <Button label="Trigger LD Error" onPress={triggerRecordedError} />
      </View>
      )}
      <EmojiPicker isVisible={isModalVisible} onClose={onModalClose}>
      <EmojiList onSelect={setPickedEmoji} onCloseModal={onModalClose} />
      </EmojiPicker>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    alignItems: "center"
  },
  imageContainer: {
    flex: 1,
  },
  footerContainer: {
    flex: 1 / 3,
    alignItems: 'center',
  },
  optionsContainer: {
    position: 'absolute',
    bottom: 80,
  },
  optionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

