import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store/index.js';

function useAppDispatch() {
    return useDispatch<AppDispatch>();
}

export { useAppDispatch };
