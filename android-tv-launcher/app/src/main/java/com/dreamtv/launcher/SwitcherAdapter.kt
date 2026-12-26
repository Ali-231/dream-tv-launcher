package com.dreamtv.launcher

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.DecelerateInterpolator
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

class SwitcherAdapter(
    private val items: MutableList<LauncherApp>,
    private val onSwitchClick: (LauncherApp) -> Unit,
    private val onRemoveRecent: (LauncherApp) -> Unit
) : RecyclerView.Adapter<SwitcherAdapter.SwitcherViewHolder>() {

    private val focusInterpolator = DecelerateInterpolator(1.8f)

    fun removeItem(app: LauncherApp) {
        val index = items.indexOfFirst { it.packageName == app.packageName }
        if (index >= 0) {
            items.removeAt(index)
            notifyItemRemoved(index)
        }
    }

    fun clearAll() {
        val count = items.size
        items.clear()
        notifyItemRangeRemoved(0, count)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): SwitcherViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_switcher_card, parent, false)
        return SwitcherViewHolder(view)
    }

    override fun onBindViewHolder(holder: SwitcherViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class SwitcherViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val banner: ImageView = itemView.findViewById(R.id.swBanner)
        private val icon: ImageView = itemView.findViewById(R.id.swIcon)
        private val name: TextView = itemView.findViewById(R.id.swName)

        fun bind(app: LauncherApp) {
            name.text = app.label
            if (app.banner != null) {
                banner.setImageDrawable(app.banner)
                banner.visibility = View.VISIBLE
                icon.visibility = View.GONE
            } else {
                banner.setImageDrawable(null)
                banner.visibility = View.GONE
                icon.setImageDrawable(app.icon)
                icon.visibility = View.VISIBLE
            }

            itemView.setOnClickListener { onSwitchClick(app) }
            itemView.setOnLongClickListener {
                onRemoveRecent(app)
                true
            }
            itemView.setOnFocusChangeListener { v, hasFocus ->
                val scale = if (hasFocus) 1.06f else 1.0f
                v.animate()
                    .scaleX(scale)
                    .scaleY(scale)
                    .translationZ(if (hasFocus) 16f else 0f)
                    .setDuration(150L)
                    .setInterpolator(focusInterpolator)
                    .start()
            }
        }
    }
}
