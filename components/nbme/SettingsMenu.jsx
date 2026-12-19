'use client'
import React, { useState } from 'react'
import { Icon } from './TopBar'

/** NBME Settings dropdown: Resize Text, Color Theme, Show/Hide Strikeout, Help. */
export default function SettingsMenu({
  zoom,
  onZoom,
  dark,
  onDark,
  showStrikeout,
  onToggleStrikeout,
  onHelp,
  onClose,
}) {
  const [submenu, setSubmenu] = useState(null)

  return (
    <div className="nbme-settingsmenu" role="menu" aria-label="Settings">
      <button
        type="button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={submenu === 'zoom'}
        onClick={() => setSubmenu(submenu === 'zoom' ? null : 'zoom')}
      >
        <span>Resize Text</span>
        <Icon name="caretRight" size={12} />
      </button>
      {submenu === 'zoom' ? (
        <div className="nbme-submenu">
          {[100, 125, 150, 200].map((z) => (
            <button
              key={z}
              type="button"
              className={zoom === z ? 'active' : ''}
              onClick={() => {
                onZoom(z)
                onClose?.()
              }}
            >
              {z}%
            </button>
          ))}
        </div>
      ) : null}

      <button
        type="button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={submenu === 'theme'}
        onClick={() => setSubmenu(submenu === 'theme' ? null : 'theme')}
      >
        <span>Color Theme</span>
        <Icon name="caretRight" size={12} />
      </button>
      {submenu === 'theme' ? (
        <div className="nbme-submenu">
          <button
            type="button"
            className={!dark ? 'active' : ''}
            onClick={() => {
              onDark(false)
              onClose?.()
            }}
          >
            Default
          </button>
          <button
            type="button"
            className={dark ? 'active' : ''}
            onClick={() => {
              onDark(true)
              onClose?.()
            }}
          >
            Dark Theme
          </button>
        </div>
      ) : null}

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onToggleStrikeout()
          onClose?.()
        }}
      >
        <span>Show/Hide Strikeout</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onHelp?.()
          onClose?.()
        }}
      >
        <span>Help</span>
      </button>
    </div>
  )
}
