package com.dreamtv.launcher

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.DecelerateInterpolator
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

class WallpaperAdapter(
    private val wallpapers: List<WallpaperSpec>,
    private var activeId: String,
    private val isArabic: Boolean,
    private val onSelect: (WallpaperSpec) -> Unit
) : RecyclerView.Adapter<WallpaperAdapter.WallpaperViewHolder>() {

    private val focusInterpolator = DecelerateInterpolator(1.8f)

    fun setActiveId(id: String) {
        activeId = id
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): WallpaperViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_wallpaper_card, parent, false)
        return WallpaperViewHolder(view)
    }

    override fun onBindViewHolder(holder: WallpaperViewHolder, position: Int) {
        holder.bind(wallpapers[position])
    }

    override fun getItemCount(): Int = wallpapers.size

    inner class WallpaperViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val thumb: ImageView = itemView.findViewById(R.id.wpThumb)
        private val check: View = itemView.findViewById(R.id.wpCheck)
        private val name: TextView = itemView.findViewById(R.id.wpName)

        fun bind(spec: WallpaperSpec) {
            thumb.setImageResource(spec.drawableRes)
            name.text = if (isArabic) spec.titleAr else spec.titleEn
            check.visibility = if (spec.id == activeId) View.VISIBLE else View.GONE

            itemView.setOnClickListener {
                onSelect(spec)
            }
            itemView.setOnFocusChangeListener { v, hasFocus ->
                val scale = if (hasFocus) 1.07f else 1.0f
                v.animate()
                    .scaleX(scale)
                    .scaleY(scale)
                    .setDuration(150L)
                    .setInterpolator(focusInterpolator)
                    .start()
            }
        }
    }
}
