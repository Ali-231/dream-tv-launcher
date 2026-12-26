package com.dreamtv.launcher

import android.graphics.BitmapFactory
import android.net.Uri
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.DecelerateInterpolator
import android.widget.ImageView
import android.widget.ProgressBar
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.net.URL

class WatchNextAdapter(
    private val scope: CoroutineScope,
    private val onItemClick: (WatchNextItem) -> Unit,
    private val onItemFocused: () -> Unit
) : RecyclerView.Adapter<WatchNextAdapter.MediaViewHolder>() {

    private val items = mutableListOf<WatchNextItem>()
    private val focusInterpolator = DecelerateInterpolator(1.8f)

    fun submitList(newItems: List<WatchNextItem>) {
        items.clear()
        items.addAll(newItems)
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MediaViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_media_card, parent, false)
        return MediaViewHolder(view)
    }

    override fun onBindViewHolder(holder: MediaViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun onViewRecycled(holder: MediaViewHolder) {
        holder.cancelImageLoad()
        super.onViewRecycled(holder)
    }

    override fun getItemCount(): Int = items.size

    inner class MediaViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val imageView: ImageView = itemView.findViewById(R.id.mediaImage)
        private val titleView: TextView = itemView.findViewById(R.id.mediaTitle)
        private val progressBar: ProgressBar = itemView.findViewById(R.id.mediaProgress)
        private var imageJob: Job? = null

        fun cancelImageLoad() {
            imageJob?.cancel()
            imageJob = null
        }

        fun bind(item: WatchNextItem) {
            cancelImageLoad()
            titleView.text = item.title
            progressBar.progress = item.progressPercent
            imageView.setImageDrawable(null)

            val uriStr = item.posterUri
            if (!uriStr.isNullOrBlank()) {
                val uri = try {
                    Uri.parse(uriStr)
                } catch (_: Exception) {
                    null
                }
                if (uri != null && (uri.scheme == "http" || uri.scheme == "https")) {
                    imageJob = scope.launch(Dispatchers.IO) {
                        val bmp = try {
                            URL(uriStr).openStream().use { stream ->
                                BitmapFactory.decodeStream(stream)
                            }
                        } catch (_: Exception) {
                            null
                        }
                        if (bmp != null) {
                            withContext(Dispatchers.Main) {
                                if (bindingAdapterPosition != RecyclerView.NO_POSITION) {
                                    imageView.setImageBitmap(bmp)
                                }
                            }
                        }
                    }
                } else if (uri != null) {
                    try {
                        imageView.setImageURI(uri)
                    } catch (_: Exception) {
                        imageView.setImageDrawable(null)
                    }
                }
            }

            itemView.setOnClickListener { onItemClick(item) }
            itemView.setOnFocusChangeListener { v, hasFocus ->
                val targetScale = if (hasFocus) 1.05f else 1.0f
                v.animate()
                    .scaleX(targetScale)
                    .scaleY(targetScale)
                    .translationZ(if (hasFocus) 14f else 0f)
                    .setDuration(160L)
                    .setInterpolator(focusInterpolator)
                    .start()
                if (hasFocus) {
                    onItemFocused()
                    v.bringToFront()
                }
            }

            val focused = itemView.isFocused
            itemView.scaleX = if (focused) 1.05f else 1.0f
            itemView.scaleY = if (focused) 1.05f else 1.0f
            itemView.translationZ = if (focused) 14f else 0f
        }
    }
}
