package com.dreamtv.launcher

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.DecelerateInterpolator
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

class AppsAdapter(
    private val onAppClick: (LauncherApp) -> Unit,
    private val onAppLongClick: (LauncherApp) -> Unit,
    private val onAppFocused: (Int) -> Unit
) : RecyclerView.Adapter<AppsAdapter.AppViewHolder>() {

    private val items = mutableListOf<LauncherApp>()
    private val focusInterpolator = DecelerateInterpolator(1.8f)

    fun submitList(newItems: List<LauncherApp>) {
        items.clear()
        items.addAll(newItems)
        notifyDataSetChanged()
    }

    fun getItemCountReal(): Int = items.size

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): AppViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_app_tile, parent, false)
        return AppViewHolder(view)
    }

    override fun onBindViewHolder(holder: AppViewHolder, position: Int) {
        val app = items[position]
        holder.bind(app)
    }

    override fun getItemCount(): Int = items.size

    inner class AppViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val tileFrame: View = itemView.findViewById(R.id.tileFrame)
        private val bannerView: ImageView = itemView.findViewById(R.id.appBanner)
        private val iconView: ImageView = itemView.findViewById(R.id.appIcon)
        private val pinBadge: View = itemView.findViewById(R.id.pinBadge)
        private val labelView: TextView = itemView.findViewById(R.id.appLabel)

        fun bind(app: LauncherApp) {
            labelView.text = app.label
            pinBadge.visibility = if (app.isPinned) View.VISIBLE else View.GONE

            if (app.banner != null) {
                bannerView.setImageDrawable(app.banner)
                bannerView.visibility = View.VISIBLE
                iconView.visibility = View.GONE
            } else {
                bannerView.setImageDrawable(null)
                bannerView.visibility = View.GONE
                iconView.setImageDrawable(app.icon)
                iconView.visibility = View.VISIBLE
            }

            itemView.setOnClickListener {
                onAppClick(app)
            }

            itemView.setOnLongClickListener {
                onAppLongClick(app)
                true
            }

            itemView.setOnFocusChangeListener { v, hasFocus ->
                val targetScale = if (hasFocus) 1.07f else 1.0f
                val targetElevation = if (hasFocus) 18f else 0f
                tileFrame.animate()
                    .scaleX(targetScale)
                    .scaleY(targetScale)
                    .translationZ(targetElevation)
                    .setDuration(170L)
                    .setInterpolator(focusInterpolator)
                    .start()
                labelView.alpha = if (hasFocus) 1.0f else 0.78f
                if (hasFocus) {
                    val pos = bindingAdapterPosition
                    if (pos != RecyclerView.NO_POSITION) {
                        onAppFocused(pos)
                    }
                    v.bringToFront()
                }
            }

            // Reset recycled state cleanly
            val focused = itemView.isFocused
            tileFrame.scaleX = if (focused) 1.07f else 1.0f
            tileFrame.scaleY = if (focused) 1.07f else 1.0f
            tileFrame.translationZ = if (focused) 18f else 0f
            labelView.alpha = if (focused) 1.0f else 0.78f
        }
    }
}
