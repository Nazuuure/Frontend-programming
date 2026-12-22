import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useOutletContext } from 'react-router-dom';
import { logout, type User } from '../../services/auth.js';
import Toolbar from '../Toolbar/Toolbar.js';
import SlideList from '../SlideList/SlideList.js';
import Workspace from '../Workspace/Workspace.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import Loading from '../Loading/Loading.js';
import styles from './EditorPage.module.css';
import { useAppDispatch } from '../../hooks/useAppDispatch.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { usePresentations } from '../../hooks/usePresentations.js';
import { useSlideNavigation } from '../../hooks/useSlideNavigation.js';
import { selectIsPreviewMode, selectPresentation } from '../../store/selectors.js';
import { setPreviewMode } from '../../store/slices/presentationSlice.js';

export default function EditorPage() {
    const user = useOutletContext<User>();
    const presentation = useSelector(selectPresentation);
    const files = usePresentations(user.id, presentation);
    const isPreviewMode = useSelector(selectIsPreviewMode);
    const dispatch = useAppDispatch();
    const shortcutsDisabled = isPreviewMode || !files.ready;
    const history = useHistoryUI(shortcutsDisabled);
    const { selectedSlide, handleSelectSlide, handleDeleteSlide } = useSlideNavigation(
        presentation,
        shortcutsDisabled,
    );
    const [toolbarContainer, setToolbarContainer] = useState<HTMLDivElement | null>(null);

    if (files.error)
        return (
            <div className={styles.empty} role="alert">
                {files.error} <Link to="/">Мои презентации</Link>
            </div>
        );
    if (!files.ready || !presentation) return <Loading />;

    if (isPreviewMode) {
        return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar
                {...history}
                files={files}
                user={user}
                onLogout={() => files.canLeave() && logout()}
                toolsRef={setToolbarContainer}
                presentation={presentation}
                currentSlideId={selectedSlide?.id}
                onDeleteSlide={handleDeleteSlide}
            />
            <div className={styles.mainArea}>
                <SlideList
                    presentation={presentation}
                    selectedSlideId={selectedSlide?.id}
                    onSelectSlide={handleSelectSlide}
                    onDeleteSlide={handleDeleteSlide}
                />
                {selectedSlide ? (
                    <Workspace
                        toolbarContainer={toolbarContainer}
                        key={selectedSlide.id}
                        slide={selectedSlide}
                    />
                ) : (
                    <div className={styles.empty}>Добавьте слайд с помощью кнопки «+» справа</div>
                )}
            </div>
        </div>
    );
}
