import { useState } from 'react';
import { useAsset } from '../../core/assets/useAsset';

const IMAGES = import.meta.glob<string>('./images/*.jpg', { query: '?url', import: 'default' });

// Components using this hook are keyed by file. A retry remounts the img
// even if the build resolves its asset module to the same URL.
export function usePhoto(id: string) {
  const [failed, setFailed] = useState(false);
  const asset = useAsset(async () => IMAGES['./images/' + id + '.jpg']!(), id);
  return {
    url: asset.value,
    failed: failed || !!asset.error,
    onError: () => setFailed(true),
    retry: () => {
      setFailed(false);
      asset.retry();
    },
  };
}
