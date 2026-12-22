import { computed } from 'vue';

import { warnings } from '@/composables/useWarnings/warnings';
import useWebRtc from '@/composables/useWebRtc';

const { webRTCLeaking } = useWebRtc();

const activeWarnings = computed(() =>
  warnings.filter((warning) => warning.id === 'webrtc-leak' && webRTCLeaking.value),
);

const useWarnings = () => {
  return {
    activeWarnings,
  };
};

export default useWarnings;
