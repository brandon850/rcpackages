import { useEffect } from 'react'
import { useProposal } from '../../context/ProposalContext.jsx'
import { toEmbedUrl } from '../../lib/pricing.js'

export default function VideoLightbox() {
  const { state, dispatch } = useProposal()

  function close() { dispatch({ type: 'CLOSE_LIGHTBOX' }) }

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') close() }
    if (state.lightboxUrl) {
      document.addEventListener('keydown', onKey)
      return () => document.removeEventListener('keydown', onKey)
    }
  }, [state.lightboxUrl])

  if (!state.lightboxUrl) return null

  return (
    <div
      id="video-lightbox"
      className="visible"
      role="dialog"
      aria-modal="true"
      onClick={e => { if (e.currentTarget === e.target) close() }}
    >
      <div className="lightbox-inner">
        <button className="lightbox-close" onClick={close} aria-label="Close video">×</button>
        <iframe
          src={toEmbedUrl(state.lightboxUrl)}
          allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture"
          title="Package overview video"
        />
      </div>
    </div>
  )
}
