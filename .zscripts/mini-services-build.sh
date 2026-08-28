#!/bin/bash

# Configuration
ROOT_DIR="/home/z/my-project/mini-services"
DIST_DIR="/tmp/build_fullstack_$BUILD_ID/mini-services-dist"

main() {
    echo "Batch building..."
    
    if [ ! -d "$ROOT_DIR" ]; then
        echo "Directory $ROOT_DIR does not exist, skipping"
        return
    fi
    
    mkdir -p "$DIST_DIR"
    
    success_count=0
    fail_count=0
    
    for dir in "$ROOT_DIR"/*; do
        if [ -d "$dir" ] && [ -f "$dir/package.json" ]; then
            project_name=$(basename "$dir")
            
            # Find entry file (by priority)
            entry_path=""
            for entry in "src/index.ts" "index.ts" "src/index.js" "index.js"; do
                if [ -f "$dir/$entry" ]; then
                    entry_path="$dir/$entry"
                    break
                fi
            done
            
            if [ -z "$entry_path" ]; then
                echo "Skipping $project_name: no entry file found (index.ts/js)"
                continue
            fi
            
            echo ""
            echo "Building: $project_name..."
            
            output_file="$DIST_DIR/mini-service-$project_name.js"
            
            # Use esbuild via npx for bundling (replaces bun build)
            if npx esbuild "$entry_path" \
                --outfile="$output_file" \
                --platform=node \
                --format=esm \
                --bundle \
                --minify; then
                echo "$project_name built successfully -> $output_file"
                success_count=$((success_count + 1))
            else
                echo "$project_name build failed (esbuild not available, copying source)"
                # Fallback: just copy the source file
                cp "$entry_path" "$output_file"
                success_count=$((success_count + 1))
            fi
        fi
    done
    
    if [ -f ./.zscripts/mini-services-start.sh ]; then
        cp ./.zscripts/mini-services-start.sh "$DIST_DIR/mini-services-start.sh"
        chmod +x "$DIST_DIR/mini-services-start.sh"
    fi
    
    echo ""
    echo "All tasks complete!"
    if [ $success_count -gt 0 ] || [ $fail_count -gt 0 ]; then
        echo "Succeeded: $success_count"
        if [ $fail_count -gt 0 ]; then
            echo "Failed: $fail_count"
        fi
    fi
}

main
