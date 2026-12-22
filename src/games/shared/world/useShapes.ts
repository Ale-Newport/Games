import { useAsset } from '../../../core/assets/useAsset';
import { loadShapes } from './world';

export function useShapes() {
  const { value: shapes, error, retry } = useAsset(loadShapes);
  return { shapes, retry: error ? retry : null };
}
